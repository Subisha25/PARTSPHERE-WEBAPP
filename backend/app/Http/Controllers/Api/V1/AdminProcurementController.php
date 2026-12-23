<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Vendor;
use App\Models\VendorPayment;
use App\Services\AuditLogger;
use App\Services\NotificationService;
use App\Services\PrivateMediaService;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

class AdminProcurementController extends Controller
{
    public function __construct(
        private readonly StockService $stockService,
        private readonly PrivateMediaService $mediaService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $q = PurchaseOrder::query()
            ->with(['vendor:id,vendor_code,shop_name,status', 'partsRequest:id,request_number', 'items.part:id,name,brand,part_number', 'vendorPayments'])
            ->latest('id');
        if ($request->filled('status')) {
            $q->where('status', $request->query('status'));
        }

        return response()->json(['success' => true, 'message' => 'Purchase orders retrieved.', 'data' => $q->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $v = $request->validate([
            'vendor_id' => ['required', 'exists:vendors,id'],
            'parts_request_id' => ['nullable', 'exists:parts_requests,id'],
            'ordered_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.part_id' => ['required', 'exists:parts,id'],
            'items.*.ordered_quantity' => ['required', 'integer', 'min:1'],
            'items.*.negotiated_unit_price' => ['required', 'numeric', 'min:0'],
            'items.*.gst_rate' => ['required', 'numeric', 'min:0', 'max:28'],
        ]);

        $vendor = Vendor::query()->findOrFail($v['vendor_id']);
        if (! $vendor->isVerified()) {
            return response()->json([
                'success' => false,
                'message' => 'Only VERIFIED vendors can supply parts for procurement.',
            ], 422);
        }

        $po = DB::transaction(function () use ($v, $vendor, $request) {
            $subtotal = 0;
            $gst = 0;
            $prepared = [];
            foreach ($v['items'] as $item) {
                $base = round($item['ordered_quantity'] * $item['negotiated_unit_price'], 2);
                $gAmt = round($base * ($item['gst_rate'] / 100), 2);
                $subtotal += $base;
                $gst += $gAmt;
                $prepared[] = [...$item, 'line_total' => round($base + $gAmt, 2)];
            }

            $poNo = 'PO-'.now()->format('Ymd').'-'.strtoupper(Str::random(4));
            $po = PurchaseOrder::query()->create([
                'po_number' => $poNo,
                'vendor_id' => $vendor->id,
                'parts_request_id' => $v['parts_request_id'] ?? null,
                'subtotal' => round($subtotal, 2),
                'gst_amount' => round($gst, 2),
                'total_amount' => round($subtotal + $gst, 2),
                'status' => 'REQUESTED',
                'ordered_date' => $v['ordered_date'] ?? now()->toDateString(),
                'notes' => $v['notes'] ?? null,
                'created_by' => $request->user()->id,
            ]);

            foreach ($prepared as $pi) {
                PurchaseOrderItem::query()->create([
                    'purchase_order_id' => $po->id,
                    'part_id' => $pi['part_id'],
                    'ordered_quantity' => $pi['ordered_quantity'],
                    'negotiated_unit_price' => $pi['negotiated_unit_price'],
                    'gst_rate' => $pi['gst_rate'],
                    'line_total' => $pi['line_total'],
                ]);
            }

            AuditLogger::log('PO_CREATED', 'procurement', "Created PO {$poNo} for verified vendor {$vendor->shop_name}.", $request->user(), PurchaseOrder::class, $po->id, null, $request);

            return $po->load(['vendor:id,vendor_code,shop_name', 'items.part:id,name,part_number']);
        });

        return response()->json(['success' => true, 'message' => 'Purchase order created.', 'data' => $po], 201);
    }

    public function updateStatus(Request $request, PurchaseOrder $purchaseOrder): JsonResponse
    {
        $v = $request->validate([
            'status' => ['required', 'string', 'in:REQUESTED,VENDOR_CONTACTED,PURCHASED,RECEIVED,REJECTED'],
            'notes' => ['nullable', 'string', 'max:1500'],
        ]);

        if ($purchaseOrder->status === 'INSPECTED') {
            return response()->json(['success' => false, 'message' => 'Already inspected purchase order cannot revert status.'], 422);
        }

        $updates = ['status' => $v['status']];
        if ($v['status'] === 'VENDOR_CONTACTED') {
            $updates['vendor_contacted_at'] = now();
        }
        if ($v['status'] === 'RECEIVED') {
            $updates['received_date'] = now()->toDateString();
        }
        if (! empty($v['notes'])) {
            $updates['notes'] = $v['notes'];
        }

        $purchaseOrder->forceFill($updates)->save();
        AuditLogger::log('PO_STATUS_UPDATED', 'procurement', "PO {$purchaseOrder->po_number} -> {$v['status']}.", $request->user(), PurchaseOrder::class, $purchaseOrder->id, null, $request);

        return response()->json(['success' => true, 'message' => "PO status updated to {$v['status']}.", 'data' => $purchaseOrder->fresh()]);
    }

    public function recordVendorPayment(Request $request, PurchaseOrder $purchaseOrder): JsonResponse
    {
        $v = $request->validate([
            'payment_method' => ['required', 'string', 'in:UPI,BANK_TRANSFER,CASH'],
            'transaction_reference' => ['nullable', 'string', 'max:120'],
            'payment_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'receipt' => ['nullable', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp,pdf'],
        ]);

        $receiptPath = null;
        if ($request->hasFile('receipt')) {
            try {
                $receiptPath = $this->mediaService->store($request->file('receipt'), "procurement/{$purchaseOrder->id}", 'doc')['file_path'];
            } catch (InvalidArgumentException $e) {
                return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
            }
        }

        $payment = VendorPayment::query()->create([
            'purchase_order_id' => $purchaseOrder->id,
            'vendor_id' => $purchaseOrder->vendor_id,
            'payment_method' => $v['payment_method'],
            'transaction_reference' => $v['transaction_reference'] ?? null,
            'payment_date' => $v['payment_date'],
            'amount' => $v['amount'],
            'receipt_file_path' => $receiptPath,
            'notes' => $v['notes'] ?? null,
            'recorded_by' => $request->user()->id,
        ]);

        if (in_array($purchaseOrder->status, ['REQUESTED', 'VENDOR_CONTACTED'], true)) {
            $purchaseOrder->forceFill(['status' => 'PURCHASED'])->save();
        }

        AuditLogger::log('VENDOR_PAYMENT_RECORDED', 'procurement', "Recorded vendor payment of Rs. {$v['amount']} for {$purchaseOrder->po_number}.", $request->user(), VendorPayment::class, $payment->id, null, $request);

        return response()->json(['success' => true, 'message' => 'Vendor payment recorded.', 'data' => $payment], 201);
    }

    /**
     * Physical receipt + inspection. Only ACCEPTED quantity enters SUPER_ADMIN_WAREHOUSE_STOCK!
     */
    public function receiveAndInspect(Request $request, PurchaseOrder $purchaseOrder): JsonResponse
    {
        $v = $request->validate([
            'inspection_notes' => ['nullable', 'string', 'max:2000'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.purchase_order_item_id' => ['required', 'exists:purchase_order_items,id'],
            'items.*.received_quantity' => ['required', 'integer', 'min:0'],
            'items.*.accepted_quantity' => ['required', 'integer', 'min:0'],
            'items.*.inspection_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($purchaseOrder->status === 'INSPECTED') {
            return response()->json(['success' => false, 'message' => 'This purchase order has already been inspected and received into warehouse stock.'], 422);
        }

        try {
            $updated = DB::transaction(function () use ($v, $purchaseOrder, $request) {
                $totalAccepted = 0;
                foreach ($v['items'] as $row) {
                    $poItem = PurchaseOrderItem::query()
                        ->where('purchase_order_id', $purchaseOrder->id)
                        ->whereKey($row['purchase_order_item_id'])
                        ->lockForUpdate()
                        ->firstOrFail();

                    $received = (int) $row['received_quantity'];
                    $accepted = (int) $row['accepted_quantity'];

                    if ($accepted > $received) {
                        throw new InvalidArgumentException('Accepted quantity cannot exceed received quantity.');
                    }

                    $deltaAccepted = $accepted - $poItem->accepted_quantity;
                    $poItem->forceFill([
                        'received_quantity' => $received,
                        'accepted_quantity' => $accepted,
                        'inspection_notes' => $row['inspection_notes'] ?? null,
                    ])->save();

                    if ($deltaAccepted > 0) {
                        $this->stockService->receiveIntoWarehouse(
                            partId: $poItem->part_id,
                            quantity: $deltaAccepted,
                            unitCost: (float) $poItem->negotiated_unit_price,
                            movementType: 'PURCHASE_RECEIPT',
                            referenceType: 'PurchaseOrder',
                            referenceId: $purchaseOrder->id,
                            vendorId: $purchaseOrder->vendor_id,
                            notes: "Accepted from PO {$purchaseOrder->po_number} after physical inspection.",
                            actor: $request->user(),
                        );
                        $totalAccepted += $deltaAccepted;
                    }
                }

                $purchaseOrder->forceFill([
                    'status' => $totalAccepted > 0 ? 'INSPECTED' : 'REJECTED',
                    'received_date' => now()->toDateString(),
                    'inspection_notes' => $v['inspection_notes'] ?? null,
                    'inspected_by' => $request->user()->id,
                ])->save();

                AuditLogger::log('PO_INSPECTED', 'procurement', "Inspected PO {$purchaseOrder->po_number}. Accepted {$totalAccepted} unit(s) into warehouse stock.", $request->user(), PurchaseOrder::class, $purchaseOrder->id, ['total_accepted' => $totalAccepted], $request);
                NotificationService::notifySuperAdmins('GOODS_RECEIVED', 'Goods Received & Inspected', "PO {$purchaseOrder->po_number}: {$totalAccepted} accepted unit(s) added to warehouse stock.", 'success', '/admin/procurement');

                return $purchaseOrder->fresh(['vendor:id,shop_name', 'items.part:id,name,part_number']);
            });
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => 'Inspection recorded. Accepted units added to warehouse stock.', 'data' => $updated]);
    }
}
