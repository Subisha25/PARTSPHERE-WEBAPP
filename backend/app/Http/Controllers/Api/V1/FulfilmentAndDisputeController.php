<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\DeliveryEvidence;
use App\Models\Dispute;
use App\Models\Order;
use App\Models\PackingEvidence;
use App\Models\Shipment;
use App\Services\AuditLogger;
use App\Services\NotificationService;
use App\Services\PrivateMediaService;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FulfilmentAndDisputeController extends Controller
{
    public function __construct(
        private readonly PrivateMediaService $mediaService,
        private readonly StockService $stockService,
    ) {}

    // --- Admin Packing Evidence ---
    public function adminPackingIndex(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Packing evidence retrieved.',
            'data' => PackingEvidence::query()->with('order:id,order_number,status')->latest('id')->get(),
        ]);
    }

    public function uploadPackingEvidence(Request $request, Order $order): JsonResponse
    {
        if (! in_array($order->status, ['PAYMENT_VERIFIED', 'PACKING', 'READY_FOR_DISPATCH'], true)) {
            return response()->json(['success' => false, 'message' => "Packing evidence requires verified payment. Current status: {$order->status}."], 422);
        }

        $v = $request->validate([
            'evidence_type' => ['required', 'string', 'in:ACTUAL_PART_PHOTO,PACKING_VIDEO,PACKAGE_PHOTO'],
            'part_verified' => ['boolean'],
            'part_number_verified' => ['boolean'],
            'quantity_verified' => ['boolean'],
            'condition_verified' => ['boolean'],
            'capture_source' => ['nullable', 'string', 'in:UPLOAD,CAMERA'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'file' => ['required', 'file', 'max:51200'], // 50MB cap for packing videos
        ]);

        $mode = $v['evidence_type'] === 'PACKING_VIDEO' ? 'video' : 'image';
        try {
            $stored = $this->mediaService->store($request->file('file'), "packing/{$order->id}", $mode);
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $record = DB::transaction(function () use ($order, $v, $stored, $request) {
            $evidence = PackingEvidence::query()->create([
                'order_id' => $order->id,
                'evidence_type' => $v['evidence_type'],
                'part_verified' => (bool) ($v['part_verified'] ?? false),
                'part_number_verified' => (bool) ($v['part_number_verified'] ?? false),
                'quantity_verified' => (bool) ($v['quantity_verified'] ?? false),
                'condition_verified' => (bool) ($v['condition_verified'] ?? false),
                'capture_source' => $v['capture_source'] ?? 'UPLOAD',
                'notes' => $v['notes'] ?? null,
                ...$stored,
                'uploaded_by' => $request->user()->id,
            ]);

            if ($order->status === 'PAYMENT_VERIFIED') {
                $order->forceFill(['status' => 'PACKING'])->save();
            }

            AuditLogger::log('PACKING_EVIDENCE_UPLOADED', 'fulfilment', "Uploaded {$v['evidence_type']} for order {$order->order_number}.", $request->user(), PackingEvidence::class, $evidence->id, null, $request);

            return $evidence;
        });

        return response()->json(['success' => true, 'message' => 'Packing evidence uploaded privately.', 'data' => $record], 201);
    }

    public function streamPackingEvidence(Request $request, PackingEvidence $evidence): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user->isSuperAdmin() || $evidence->order->technician_profile_id === $user->technicianProfile?->id, 403);

        return $this->mediaService->stream($evidence->file_path, $evidence->original_name, $evidence->mime_type, $request->boolean('download'));
    }

    // --- Admin Dispatch & Shipments ---
    public function adminShipments(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Shipments retrieved.',
            'data' => Shipment::query()->with('order.technicianProfile:id,workshop_name,city,state')->latest('id')->get(),
        ]);
    }

    public function dispatchOrder(Request $request, Order $order): JsonResponse
    {
        if (! in_array($order->status, ['PAYMENT_VERIFIED', 'PACKING', 'READY_FOR_DISPATCH'], true)) {
            return response()->json(['success' => false, 'message' => "Order must be payment-verified before dispatch. Current status: {$order->status}."], 422);
        }

        $v = $request->validate([
            'courier_company' => ['required', 'string', 'max:120'],
            'tracking_number' => ['required', 'string', 'max:120'],
            'dispatch_date' => ['required', 'date'],
            'estimated_delivery_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        try {
            $shipment = DB::transaction(function () use ($order, $v, $request) {
                $lockedOrder = Order::query()->with('items')->whereKey($order->id)->lockForUpdate()->firstOrFail();

                // Deduct reserved warehouse stock upon physical dispatch (supplier stock already deducted on confirmation)
                foreach ($lockedOrder->items as $item) {
                    if ($item->part_id && $item->reserved_quantity > 0) {
                        $partModel = \App\Models\Part::query()->find($item->part_id);
                        if (! $partModel || $partModel->part_source !== 'SUPPLIER_STOCK') {
                            $this->stockService->dispatchReservedForOrder($item->part_id, $item->reserved_quantity, $lockedOrder->id, $request->user());
                        }
                    }
                }

                $shipment = Shipment::query()->create([
                    'order_id' => $lockedOrder->id,
                    'courier_company' => $v['courier_company'],
                    'tracking_number' => $v['tracking_number'],
                    'dispatch_date' => $v['dispatch_date'],
                    'estimated_delivery_date' => $v['estimated_delivery_date'] ?? null,
                    'status' => 'DISPATCHED',
                    'notes' => $v['notes'] ?? null,
                    'dispatched_by' => $request->user()->id,
                ]);

                $lockedOrder->forceFill([
                    'status' => 'DISPATCHED',
                    'dispatched_at' => now(),
                ])->save();

                PackingEvidence::query()
                    ->where('order_id', $lockedOrder->id)
                    ->whereNull('shipment_id')
                    ->update(['shipment_id' => $shipment->id]);

                AuditLogger::log('ORDER_DISPATCHED', 'fulfilment', "Order {$lockedOrder->order_number} dispatched via {$v['courier_company']} ({$v['tracking_number']}).", $request->user(), Shipment::class, $shipment->id, null, $request);
                NotificationService::notifyUser($lockedOrder->technicianProfile->user_id, 'ORDER_DISPATCHED', 'Order Dispatched', "Order {$lockedOrder->order_number} shipped via {$v['courier_company']}. Tracking: {$v['tracking_number']}.", 'info', '/technician/deliveries');

                return $shipment;
            });
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => 'Order dispatched and reserved stock deducted.', 'data' => $shipment], 201);
    }

    // --- Delivery Evidence & Technician Confirmation ---
    public function adminDeliveryEvidence(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Delivery evidence retrieved.',
            'data' => DeliveryEvidence::query()->with(['order:id,order_number,status', 'order.technicianProfile:id,workshop_name,city'])->latest('id')->get(),
        ]);
    }

    public function uploadDeliveryEvidence(Request $request, Order $order): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        abort_unless($order->technician_profile_id === $profile->id, 403);

        $v = $request->validate([
            'evidence_type' => ['required', 'string', 'in:UNBOXING_VIDEO,RECEIVED_PART_PHOTO,PACKAGE_CONDITION_PHOTO'],
            'quantity_ok' => ['nullable', 'boolean'],
            'condition_ok' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'file' => ['required', 'file', 'max:51200'],
        ]);

        $mode = $v['evidence_type'] === 'UNBOXING_VIDEO' ? 'video' : 'image';
        try {
            $stored = $this->mediaService->store($request->file('file'), "delivery/{$order->id}", $mode);
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $record = DeliveryEvidence::query()->create([
            'order_id' => $order->id,
            'shipment_id' => $order->shipment?->id,
            'technician_profile_id' => $profile->id,
            'evidence_type' => $v['evidence_type'],
            'quantity_ok' => $v['quantity_ok'] ?? null,
            'condition_ok' => $v['condition_ok'] ?? null,
            'notes' => $v['notes'] ?? null,
            ...$stored,
        ]);

        return response()->json(['success' => true, 'message' => 'Delivery evidence uploaded privately.', 'data' => $record], 201);
    }

    public function confirmDelivery(Request $request, Order $order): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        abort_unless($order->technician_profile_id === $profile->id, 403);

        if (! in_array($order->status, ['DISPATCHED', 'DELIVERED'], true)) {
            return response()->json(['success' => false, 'message' => "Cannot confirm delivery while order status is {$order->status}."], 422);
        }

        $v = $request->validate([
            'quantity_ok' => ['required', 'accepted'],
            'condition_ok' => ['required', 'accepted'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ], [
            'quantity_ok.accepted' => 'Please confirm received quantity matches your order or raise a discrepancy claim.',
            'condition_ok.accepted' => 'Please confirm item condition is satisfactory or raise a discrepancy claim.',
        ]);

        $hasEvidence = DeliveryEvidence::query()->where('order_id', $order->id)->exists();
        if (! $hasEvidence) {
            return response()->json([
                'success' => false,
                'message' => 'Please upload at least one unboxing video or received-part photo before confirming delivery.',
            ], 422);
        }

        DB::transaction(function () use ($order, $v, $request) {
            DeliveryEvidence::query()
                ->where('order_id', $order->id)
                ->update([
                    'quantity_ok' => true,
                    'condition_ok' => true,
                    'receipt_confirmed' => true,
                    'confirmed_at' => now(),
                ]);

            if ($order->shipment) {
                $order->shipment->forceFill([
                    'status' => 'DELIVERED',
                    'actual_delivery_date' => now()->toDateString(),
                ])->save();
            }

            $order->forceFill([
                'status' => 'COMPLETED',
                'delivered_at' => $order->delivered_at ?? now(),
                'completed_at' => now(),
            ])->save();

            AuditLogger::log('DELIVERY_CONFIRMED', 'fulfilment', "Technician confirmed delivery for {$order->order_number}. Order marked COMPLETED.", $request->user(), Order::class, $order->id, ['notes' => $v['notes'] ?? null], $request);
            NotificationService::notifySuperAdmins('DELIVERY_CONFIRMED', 'Order Delivery Confirmed', "Order {$order->order_number} confirmed received and COMPLETED.", 'success', '/admin/orders');
        });

        return response()->json(['success' => true, 'message' => 'Delivery confirmed. Order marked COMPLETED.', 'data' => $order->fresh()]);
    }

    public function streamDeliveryEvidence(Request $request, DeliveryEvidence $evidence): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user->isSuperAdmin() || $evidence->technician_profile_id === $user->technicianProfile?->id, 403);

        return $this->mediaService->stream($evidence->file_path, $evidence->original_name, $evidence->mime_type, $request->boolean('download'));
    }

    // --- Disputes / Discrepancy Claims ---
    public function adminDisputes(Request $request): JsonResponse
    {
        $q = Dispute::query()
            ->with(['order:id,order_number,status,grand_total', 'technicianProfile:id,workshop_name,city', 'resolver:id,name'])
            ->latest('id');
        if ($request->filled('status')) {
            $q->where('status', $request->query('status'));
        }

        return response()->json(['success' => true, 'message' => 'Disputes retrieved.', 'data' => $q->get()]);
    }

    public function technicianDisputes(Request $request): JsonResponse
    {
        $rows = Dispute::query()
            ->with('order:id,order_number,status')
            ->where('technician_profile_id', $request->user()->technicianProfile->id)
            ->latest('id')
            ->get();

        return response()->json(['success' => true, 'message' => 'Your discrepancy claims retrieved.', 'data' => $rows]);
    }

    public function storeDispute(Request $request, Order $order): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        abort_unless($order->technician_profile_id === $profile->id, 403);

        $v = $request->validate([
            'reason_type' => ['required', 'string', 'in:WRONG_PART,DAMAGED_PART,MISSING_QUANTITY,INCORRECT_QUANTITY,DISPATCH_MISTAKE,OTHER'],
            'description' => ['required', 'string', 'min:10', 'max:3000'],
            'evidence' => ['nullable', 'file', 'max:20480'],
        ]);

        $evidencePaths = [];
        if ($request->hasFile('evidence')) {
            try {
                $stored = $this->mediaService->store($request->file('evidence'), "disputes/{$order->id}", 'all');
                $evidencePaths[] = [
                    'id' => Str::uuid()->toString(),
                    'file_path' => $stored['file_path'],
                    'original_name' => $stored['original_name'],
                    'mime_type' => $stored['mime_type'],
                ];
            } catch (InvalidArgumentException $e) {
                return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
            }
        }

        $dispute = DB::transaction(function () use ($order, $profile, $v, $evidencePaths, $request) {
            $dNo = 'DSP-'.now()->format('Ymd').'-'.strtoupper(Str::random(4));
            $dispute = Dispute::query()->create([
                'dispute_number' => $dNo,
                'order_id' => $order->id,
                'technician_profile_id' => $profile->id,
                'reason_type' => $v['reason_type'],
                'description' => $v['description'],
                'evidence_paths' => $evidencePaths ?: null,
                'status' => 'OPEN',
            ]);

            $order->forceFill(['status' => 'DISPUTED'])->save();
            AuditLogger::log('DISPUTE_CREATED', 'disputes', "Dispute {$dNo} opened on {$order->order_number} ({$v['reason_type']}).", $request->user(), Dispute::class, $dispute->id, null, $request);
            NotificationService::notifySuperAdmins('DISPUTE_CREATED', 'New Discrepancy Claim', "{$dNo} raised by {$profile->workshop_name} on {$order->order_number}.", 'danger', '/admin/disputes');

            return $dispute;
        });

        return response()->json(['success' => true, 'message' => 'Discrepancy claim submitted for review.', 'data' => $dispute], 201);
    }

    public function resolveDispute(Request $request, Dispute $dispute): JsonResponse
    {
        $v = $request->validate([
            'status' => ['required', 'string', 'in:UNDER_REVIEW,EVIDENCE_REQUESTED,RESOLVED_REPLACEMENT,RESOLVED_REFUND,REJECTED,CLOSED'],
            'admin_resolution_notes' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        $dispute->forceFill([
            'status' => $v['status'],
            'admin_resolution_notes' => $v['admin_resolution_notes'],
            'resolved_by' => $request->user()->id,
            'resolved_at' => in_array($v['status'], ['RESOLVED_REPLACEMENT', 'RESOLVED_REFUND', 'REJECTED', 'CLOSED'], true) ? now() : null,
        ])->save();

        AuditLogger::log('DISPUTE_UPDATED', 'disputes', "Dispute {$dispute->dispute_number} -> {$v['status']}.", $request->user(), Dispute::class, $dispute->id, null, $request);
        NotificationService::notifyUser($dispute->technicianProfile->user_id, 'DISPUTE_UPDATED', "Claim {$dispute->dispute_number} Updated", "Status: {$v['status']}. Note: {$v['admin_resolution_notes']}", 'info', '/technician/disputes');

        return response()->json(['success' => true, 'message' => 'Dispute updated.', 'data' => $dispute->fresh()]);
    }
}
