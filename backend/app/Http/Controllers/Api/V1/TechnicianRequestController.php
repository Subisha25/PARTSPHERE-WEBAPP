<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\PartCategory;
use App\Models\PartsRequest;
use App\Models\PartsRequestItem;
use App\Models\Quotation;
use App\Models\VehicleBrand;
use App\Models\VehicleModel;
use App\Models\VehicleVariant;
use App\Services\AuditLogger;
use App\Services\InvoiceService;
use App\Services\NotificationService;
use App\Services\PrivateMediaService;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TechnicianRequestController extends Controller
{
    public function __construct(
        private readonly PrivateMediaService $mediaService,
        private readonly StockService $stockService,
        private readonly InvoiceService $invoiceService,
    ) {}

    public function referenceData(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Catalogue reference data loaded.',
            'data' => [
                'categories' => PartCategory::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
                'brands' => VehicleBrand::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
                'models' => VehicleModel::query()->where('is_active', true)->orderBy('name')->get(['id', 'vehicle_brand_id', 'name']),
                'variants' => VehicleVariant::query()->where('is_active', true)->orderByDesc('year_from')->get(['id', 'vehicle_model_id', 'variant_name', 'year_from', 'year_to', 'engine_code']),
            ],
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        $rows = PartsRequest::query()
            ->with(['items', 'quotations:id,parts_request_id,quotation_number,revision_number,grand_total,status,valid_until', 'orders:id,parts_request_id,order_number,status,grand_total'])
            ->where('technician_profile_id', $profile->id)
            ->latest('id')
            ->get();

        return response()->json(['success' => true, 'message' => 'Parts requests retrieved.', 'data' => $rows]);
    }

    public function show(Request $request, PartsRequest $partsRequest): JsonResponse
    {
        abort_unless($partsRequest->technician_profile_id === $request->user()->technicianProfile->id, 403);
        $partsRequest->load(['items.category:id,name', 'quotations.items', 'orders.invoices', 'orders.shipment']);

        return response()->json(['success' => true, 'message' => 'Parts request details retrieved.', 'data' => $partsRequest]);
    }

    public function store(Request $request): JsonResponse
    {
        $profile = $request->user()->technicianProfile;

        $v = $request->validate([
            'equipment_name' => ['required_without:vehicle_brand_name', 'nullable', 'string', 'max:200'],
            'category_name' => ['nullable', 'string', 'max:150'],
            'subcategory_name' => ['nullable', 'string', 'max:150'],
            'brand' => ['nullable', 'string', 'max:120'],
            'model_type' => ['nullable', 'string', 'max:150'],
            'vehicle_brand_id' => ['nullable', 'exists:vehicle_brands,id'],
            'vehicle_model_id' => ['nullable', 'exists:vehicle_models,id'],
            'vehicle_variant_id' => ['nullable', 'exists:vehicle_variants,id'],
            'vehicle_brand_name' => ['nullable', 'string', 'max:120'],
            'vehicle_model_name' => ['nullable', 'string', 'max:120'],
            'manufacturing_year' => ['nullable', 'integer', 'min:1950', 'max:2035'],
            'variant_name' => ['nullable', 'string', 'max:120'],
            'engine_number' => ['nullable', 'string', 'max:80'],
            'chassis_number' => ['nullable', 'string', 'max:80'],
            'urgency' => ['required', 'string', 'in:LOW,NORMAL,HIGH,URGENT'],
            'expected_budget' => ['nullable', 'numeric', 'min:0'],
            'remarks' => ['nullable', 'string', 'max:2000'],
            'delivery_address' => ['required', 'string', 'min:5', 'max:1000'],
            'contact_name' => ['required', 'string', 'max:120'],
            'contact_mobile' => ['required', 'string', 'max:20'],
            'items' => ['required', 'array', 'min:1', 'max:25'],
            'items.*.part_category_id' => ['nullable', 'exists:part_categories,id'],
            'items.*.equipment_name' => ['nullable', 'string', 'max:200'],
            'items.*.category_name' => ['nullable', 'string', 'max:150'],
            'items.*.subcategory_name' => ['nullable', 'string', 'max:150'],
            'items.*.matched_part_id' => ['nullable', 'integer', 'exists:parts,id'],
            'items.*.is_manual_part' => ['nullable', 'boolean'],
            'items.*.model_type' => ['nullable', 'string', 'max:150'],
            'items.*.part_name' => ['required', 'string', 'max:200'],
            'items.*.brand' => ['nullable', 'string', 'max:120'],
            'items.*.part_number' => ['nullable', 'string', 'max:100'],
            'items.*.required_quantity' => ['required', 'integer', 'min:1', 'max:500'],
            'items.*.expected_budget' => ['nullable', 'numeric', 'min:0'],
            'items.*.condition_preference' => ['nullable', 'string', 'max:40'],
            'items.*.description' => ['nullable', 'string', 'max:1500'],
        ]);

        $created = DB::transaction(function () use ($v, $profile, $request) {
            $reqNo = 'PR-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));

            $equip = $v['equipment_name'] ?? trim(($v['vehicle_brand_name'] ?? '').' '.($v['vehicle_model_name'] ?? ''));

            $pr = PartsRequest::query()->create([
                'request_number' => $reqNo,
                'technician_profile_id' => $profile->id,
                'equipment_name' => $equip ?: null,
                'category_name' => $v['category_name'] ?? null,
                'subcategory_name' => $v['subcategory_name'] ?? null,
                'brand' => $v['brand'] ?? ($v['vehicle_brand_name'] ?? null),
                'model_type' => $v['model_type'] ?? ($v['vehicle_model_name'] ?? null),
                'vehicle_brand_id' => $v['vehicle_brand_id'] ?? null,
                'vehicle_model_id' => $v['vehicle_model_id'] ?? null,
                'vehicle_variant_id' => $v['vehicle_variant_id'] ?? null,
                'vehicle_brand_name' => $v['vehicle_brand_name'] ?? ($v['brand'] ?? ($equip ?: 'Universal')),
                'vehicle_model_name' => $v['vehicle_model_name'] ?? ($v['model_type'] ?? 'General'),
                'manufacturing_year' => $v['manufacturing_year'] ?? null,
                'variant_name' => $v['variant_name'] ?? null,
                'engine_number' => $v['engine_number'] ?? null,
                'chassis_number' => $v['chassis_number'] ?? null,
                'urgency' => $v['urgency'],
                'expected_budget' => $v['expected_budget'] ?? null,
                'remarks' => $v['remarks'] ?? null,
                'delivery_address' => $v['delivery_address'],
                'contact_name' => $v['contact_name'],
                'contact_mobile' => $v['contact_mobile'],
                'status' => 'SUBMITTED',
            ]);

            foreach ($v['items'] as $item) {
                PartsRequestItem::query()->create([
                    'parts_request_id' => $pr->id,
                    'part_category_id' => $item['part_category_id'] ?? null,
                    'equipment_name' => $item['equipment_name'] ?? $equip,
                    'category_name' => $item['category_name'] ?? ($v['category_name'] ?? null),
                    'subcategory_name' => $item['subcategory_name'] ?? ($v['subcategory_name'] ?? null),
                    'matched_part_id' => $item['matched_part_id'] ?? null,
                    'is_manual_part' => (bool) ($item['is_manual_part'] ?? empty($item['matched_part_id'])),
                    'model_type' => $item['model_type'] ?? ($v['model_type'] ?? null),
                    'part_name' => $item['part_name'],
                    'brand' => $item['brand'] ?? null,
                    'part_number' => $item['part_number'] ?? null,
                    'required_quantity' => $item['required_quantity'],
                    'expected_budget' => $item['expected_budget'] ?? null,
                    'condition_preference' => $item['condition_preference'] ?? 'ANY',
                    'description' => $item['description'] ?? null,
                ]);
            }

            AuditLogger::log('PARTS_REQUEST_SUBMITTED', 'requests', "Parts request {$reqNo} submitted by {$profile->workshop_name}.", $request->user(), PartsRequest::class, $pr->id, null, $request);
            NotificationService::notifySuperAdmins('PARTS_REQUEST_SUBMITTED', 'New Parts Request', "{$profile->workshop_name} submitted {$reqNo} ({$equip}).", 'warning', '/admin/parts-requests');

            return $pr->load('items');
        });

        return response()->json(['success' => true, 'message' => 'Parts request submitted.', 'data' => $created], 201);
    }

    public function uploadItemPhoto(Request $request, PartsRequest $partsRequest, PartsRequestItem $item): JsonResponse
    {
        abort_unless($partsRequest->technician_profile_id === $request->user()->technicianProfile->id, 403);
        abort_unless($item->parts_request_id === $partsRequest->id, 404);

        $request->validate([
            'photo_type' => ['required', 'string', 'in:damaged_part,part_label,reference_image'],
            'file' => ['required', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
        ]);

        try {
            $stored = $this->mediaService->store($request->file('file'), "requests/{$partsRequest->id}", 'image');
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $photos = $item->photos ?? [];
        $photos[] = [
            'id' => Str::uuid()->toString(),
            'photo_type' => $request->input('photo_type'),
            'file_path' => $stored['file_path'],
            'original_name' => $stored['original_name'],
            'mime_type' => $stored['mime_type'],
        ];
        $item->forceFill(['photos' => $photos])->save();

        return response()->json(['success' => true, 'message' => 'Request photo uploaded.', 'data' => $item], 201);
    }

    public function streamItemPhoto(Request $request, PartsRequest $partsRequest, PartsRequestItem $item, string $photoId): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user->isSuperAdmin() || $partsRequest->technician_profile_id === $user->technicianProfile?->id, 403);
        abort_unless($item->parts_request_id === $partsRequest->id, 404);

        $photo = collect($item->photos ?? [])->firstWhere('id', $photoId);
        abort_unless($photo, 404);

        return $this->mediaService->stream($photo['file_path'], $photo['original_name'], $photo['mime_type']);
    }

    // --- Quotations (Technician side) ---
    public function quotations(Request $request): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        $rows = Quotation::query()
            ->with(['items', 'partsRequest:id,request_number,vehicle_brand_name,vehicle_model_name', 'order:id,quotation_id,order_number,status'])
            ->where('technician_profile_id', $profile->id)
            ->where('status', '!=', 'DRAFT')
            ->latest('id')
            ->get();

        return response()->json(['success' => true, 'message' => 'Quotations retrieved.', 'data' => $rows]);
    }

    public function respondToQuotation(Request $request, Quotation $quotation): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        abort_unless($quotation->technician_profile_id === $profile->id, 403);

        $v = $request->validate([
            'action' => ['required', 'string', 'in:ACCEPT,DECLINE,REQUEST_REVISION'],
            'notes' => ['nullable', 'string', 'max:1500'],
        ]);

        if (! in_array($quotation->status, ['SENT', 'REVISED'], true)) {
            return response()->json([
                'success' => false,
                'message' => "Quotation cannot be responded to while status is {$quotation->status}.",
            ], 422);
        }

        if ($quotation->valid_until && $quotation->valid_until->isPast() && $v['action'] === 'ACCEPT') {
            return response()->json(['success' => false, 'message' => 'This quotation has expired. Please request a revision.'], 422);
        }

        // Prevent duplicate orders from repeated accept calls or double clicks.
        if ($v['action'] === 'ACCEPT' && Order::query()->where('quotation_id', $quotation->id)->exists()) {
            return response()->json(['success' => false, 'message' => 'An order has already been created for this quotation.'], 409);
        }

        try {
            $result = DB::transaction(function () use ($quotation, $v, $request) {
                $quotation->load(['items', 'partsRequest']);

                if ($v['action'] === 'DECLINE') {
                    $quotation->forceFill([
                        'status' => 'DECLINED',
                        'technician_response_notes' => $v['notes'] ?? null,
                        'responded_at' => now(),
                    ])->save();
                    $quotation->partsRequest->forceFill(['status' => 'DECLINED'])->save();
                    AuditLogger::log('QUOTATION_DECLINED', 'quotations', "Quotation {$quotation->quotation_number} declined.", $request->user(), Quotation::class, $quotation->id, null, $request);

                    return ['quotation' => $quotation->fresh(), 'order' => null, 'proforma_invoice' => null];
                }

                if ($v['action'] === 'REQUEST_REVISION') {
                    $quotation->forceFill([
                        'status' => 'REVISION_REQUESTED',
                        'technician_response_notes' => $v['notes'] ?? 'Revision requested by technician.',
                        'responded_at' => now(),
                    ])->save();
                    AuditLogger::log('QUOTATION_REVISION_REQUESTED', 'quotations', "Revision requested for {$quotation->quotation_number}.", $request->user(), Quotation::class, $quotation->id, null, $request);
                    NotificationService::notifySuperAdmins('QUOTATION_REVISION_REQUESTED', 'Quotation Revision Requested', "Technician requested revision on {$quotation->quotation_number}.", 'warning', '/admin/quotations');

                    return ['quotation' => $quotation->fresh(), 'order' => null, 'proforma_invoice' => null];
                }

                // ACCEPT -> Confirm order, reserve warehouse stock, generate Proforma Invoice!
                $lockedQuote = Quotation::query()->whereKey($quotation->id)->lockForUpdate()->firstOrFail();
                if (Order::query()->where('quotation_id', $lockedQuote->id)->exists()) {
                    throw new InvalidArgumentException('An order has already been created for this quotation.');
                }

                $orderNo = 'ORD-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));
                $order = Order::query()->create([
                    'order_number' => $orderNo,
                    'quotation_id' => $lockedQuote->id,
                    'parts_request_id' => $lockedQuote->parts_request_id,
                    'technician_profile_id' => $lockedQuote->technician_profile_id,
                    'subtotal' => $lockedQuote->subtotal,
                    'gst_total' => $lockedQuote->gst_total,
                    'courier_charges' => $lockedQuote->courier_charges,
                    'discount_amount' => $lockedQuote->discount_amount,
                    'grand_total' => $lockedQuote->grand_total,
                    'delivery_address' => $lockedQuote->partsRequest->delivery_address,
                    'contact_name' => $lockedQuote->partsRequest->contact_name,
                    'contact_mobile' => $lockedQuote->partsRequest->contact_mobile,
                    'status' => 'PAYMENT_PENDING',
                    'confirmed_at' => now(),
                ]);

                foreach ($lockedQuote->items as $qItem) {
                    $reservedQty = 0;
                    if ($qItem->part_id) {
                        $partModel = \App\Models\Part::query()->find($qItem->part_id);
                        if ($partModel && $partModel->part_source === 'SUPPLIER_STOCK' && $partModel->vendor_id) {
                            $this->stockService->adjustSupplierStock(
                                vendorId: $partModel->vendor_id,
                                partId: $partModel->id,
                                quantityChange: -$qItem->quantity,
                                purchasePrice: (float) ($partModel->purchase_price ?? 0),
                                reason: "Order {$orderNo} confirmed — reduced supplier stock.",
                                movementType: 'ORDER_CONFIRMATION',
                                orderId: $order->id,
                                actor: $request->user(),
                            );
                        } else {
                            $this->stockService->reserveForOrder($qItem->part_id, $qItem->quantity, $order->id, $request->user());
                        }
                        $reservedQty = $qItem->quantity;
                    }

                    OrderItem::query()->create([
                        'order_id' => $order->id,
                        'part_id' => $qItem->part_id,
                        'part_name' => $qItem->part_name,
                        'brand' => $qItem->brand,
                        'part_number' => $qItem->part_number,
                        'quantity' => $qItem->quantity,
                        'reserved_quantity' => $reservedQty,
                        'unit_price' => $qItem->unit_price,
                        'gst_rate' => $qItem->gst_rate,
                        'gst_amount' => $qItem->gst_amount,
                        'line_total' => $qItem->line_total,
                    ]);
                }

                $lockedQuote->forceFill([
                    'status' => 'ACCEPTED',
                    'technician_response_notes' => $v['notes'] ?? null,
                    'responded_at' => now(),
                ])->save();
                $lockedQuote->partsRequest->forceFill(['status' => 'ACCEPTED'])->save();

                $proforma = $this->invoiceService->generate($order, 'PROFORMA', $request->user());

                AuditLogger::log('QUOTATION_ACCEPTED', 'quotations', "Quotation {$lockedQuote->quotation_number} accepted. Order {$orderNo} and Proforma {$proforma->invoice_number} generated.", $request->user(), Order::class, $order->id, null, $request);
                NotificationService::notifySuperAdmins('QUOTATION_ACCEPTED', 'Quotation Accepted & Order Confirmed', "Order {$orderNo} confirmed. Proforma {$proforma->invoice_number} issued.", 'success', '/admin/orders');
                NotificationService::notifyUser($request->user()->id, 'ORDER_CONFIRMED', 'Order Confirmed & Proforma Ready', "Order {$orderNo} is confirmed. Please review Proforma Invoice {$proforma->invoice_number} and submit offline payment details.", 'success', '/technician/orders');

                return ['quotation' => $lockedQuote->fresh(), 'order' => $order->load('items'), 'proforma_invoice' => $proforma];
            });
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json([
            'success' => true,
            'message' => match ($v['action']) {
                'ACCEPT' => 'Quotation accepted! Order confirmed and Proforma Invoice generated.',
                'DECLINE' => 'Quotation declined.',
                default => 'Revision request sent to Super Admin.',
            },
            'data' => $result,
        ]);
    }
}
