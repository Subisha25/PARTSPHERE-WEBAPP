<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PartsRequest;
use App\Models\PartsRequestItem;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\Setting;
use App\Models\VendorStock;
use App\Models\WarehouseStock;
use App\Services\AuditLogger;
use App\Services\ChatService;
use App\Services\NotificationService;
use App\Services\PrivateMediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminRequestAndQuotationController extends Controller
{
    public function __construct(
        private readonly PrivateMediaService $mediaService,
        private readonly ChatService $chatService,
    ) {}

    public function requestsIndex(Request $request): JsonResponse
    {
        $status = trim((string) $request->query('status', ''));
        $queue = trim((string) $request->query('queue', ''));
        $submissionMode = strtoupper(trim((string) $request->query('submission_mode', '')));
        $search = trim((string) $request->query('search', ''));

        $q = PartsRequest::query()
            ->with([
                'technicianProfile:id,user_id,workshop_name,city,state,gstin',
                'technicianProfile.user:id,name,email,mobile',
                'items.matchedPart:id,name,brand,part_number,selling_price,gst_rate',
                'quotations:id,parts_request_id,quotation_number,revision_number,grand_total,status,sent_at,responded_at',
            ])
            ->withCount(['quotations', 'purchaseOrders'])
            ->latest('id');

        if (in_array($submissionMode, ['FORM', 'VOICE_AI'], true)) {
            $q->where('submission_mode', $submissionMode);
        } elseif ($queue === 'form') {
            $q->where(fn ($sub) => $sub->where('submission_mode', 'FORM')->orWhereNull('submission_mode'));
        } elseif ($queue === 'voice') {
            $q->where('submission_mode', 'VOICE_AI');
        } elseif ($queue === 'pending') {
            $q->whereIn('status', ['SUBMITTED', 'PENDING_QUOTATION', 'UNDER_REVIEW', 'NEED_MORE_INFO', 'SOURCING'])
                ->whereDoesntHave('quotations', fn ($qq) => $qq->whereIn('status', ['SENT', 'REVISED', 'ACCEPTED']));
        } elseif ($queue === 'sent') {
            $q->where(function ($sub) {
                $sub->whereIn('status', ['QUOTED', 'QUOTATION_SENT'])
                    ->orWhereHas('quotations', fn ($qq) => $qq->whereIn('status', ['SENT', 'REVISED']));
            });
        } elseif ($queue === 'closed') {
            $q->whereIn('status', ['ACCEPTED', 'QUOTATION_ACCEPTED', 'DECLINED', 'QUOTATION_REJECTED', 'CLOSED']);
        } elseif ($status !== '') {
            $q->where('status', $status);
        }
        if ($search !== '') {
            $q->where(function ($sub) use ($search) {
                $sub->where('request_number', 'like', "%{$search}%")
                    ->orWhere('equipment_name', 'like', "%{$search}%")
                    ->orWhere('category_name', 'like', "%{$search}%")
                    ->orWhere('vehicle_brand_name', 'like', "%{$search}%")
                    ->orWhere('vehicle_model_name', 'like', "%{$search}%");
            });
        }

        $counts = [
            'all' => PartsRequest::query()->count(),
            'form' => PartsRequest::query()->where(fn ($sub) => $sub->where('submission_mode', 'FORM')->orWhereNull('submission_mode'))->count(),
            'voice' => PartsRequest::query()->where('submission_mode', 'VOICE_AI')->count(),
            'pending' => PartsRequest::query()
                ->whereIn('status', ['SUBMITTED', 'PENDING_QUOTATION', 'UNDER_REVIEW', 'NEED_MORE_INFO', 'SOURCING'])
                ->whereDoesntHave('quotations', fn ($qq) => $qq->whereIn('status', ['SENT', 'REVISED', 'ACCEPTED']))
                ->count(),
            'sent' => PartsRequest::query()
                ->where(function ($sub) {
                    $sub->whereIn('status', ['QUOTED', 'QUOTATION_SENT'])
                        ->orWhereHas('quotations', fn ($qq) => $qq->whereIn('status', ['SENT', 'REVISED']));
                })
                ->count(),
            'closed' => PartsRequest::query()
                ->whereIn('status', ['ACCEPTED', 'QUOTATION_ACCEPTED', 'DECLINED', 'QUOTATION_REJECTED', 'CLOSED'])
                ->count(),
        ];

        $paginated = $q->paginate(20)->toArray();
        $paginated['counts'] = $counts;

        return response()->json(['success' => true, 'message' => 'Parts requests retrieved.', 'data' => $paginated]);
    }

    public function requestShow(PartsRequest $partsRequest): JsonResponse
    {
        $partsRequest->load([
            'technicianProfile.user:id,name,email,mobile',
            'items.category:id,name',
            'items.matchedPart.warehouseStock',
            'quotations.items',
            'purchaseOrders.vendor:id,shop_name,vendor_code',
            'purchaseOrders.items.part:id,name,part_number',
        ]);

        // Attach strictly separated warehouse & verified-vendor stock hints per item
        $stockHints = [];
        foreach ($partsRequest->items as $item) {
            if ($item->matched_part_id) {
                $wh = WarehouseStock::query()->where('part_id', $item->matched_part_id)->first();
                $vs = VendorStock::query()
                    ->with('vendor:id,vendor_code,shop_name,city,status')
                    ->where('part_id', $item->matched_part_id)
                    ->whereHas('vendor', fn ($vq) => $vq->where('status', 'VERIFIED'))
                    ->get();
                $stockHints[$item->id] = [
                    'warehouse_available' => $wh?->available_quantity ?? 0,
                    'vendor_stocks' => $vs,
                ];
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Parts request details loaded.',
            'data' => [
                'request' => $partsRequest,
                'stock_hints' => $stockHints,
            ],
        ]);
    }

    public function updateRequestStatus(Request $request, PartsRequest $partsRequest): JsonResponse
    {
        $v = $request->validate([
            'status' => ['required', 'string', 'in:SUBMITTED,UNDER_REVIEW,NEED_MORE_INFO,SOURCING,QUOTED,ACCEPTED,DECLINED,CLOSED'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $partsRequest->forceFill([
            'status' => $v['status'],
            'admin_notes' => $v['admin_notes'] ?? $partsRequest->admin_notes,
            'assigned_to' => $request->user()->id,
            'reviewed_at' => now(),
        ])->save();

        AuditLogger::log('PARTS_REQUEST_STATUS_UPDATED', 'requests', "Request {$partsRequest->request_number} -> {$v['status']}.", $request->user(), PartsRequest::class, $partsRequest->id, null, $request);

        return response()->json(['success' => true, 'message' => 'Request status updated.', 'data' => $partsRequest->fresh()]);
    }

    public function matchRequestItemPart(Request $request, PartsRequest $partsRequest, PartsRequestItem $item): JsonResponse
    {
        abort_unless($item->parts_request_id === $partsRequest->id, 404);
        $v = $request->validate([
            'matched_part_id' => ['required', 'exists:parts,id'],
            'compatibility_verified' => ['boolean'],
        ]);

        $item->forceFill([
            'matched_part_id' => $v['matched_part_id'],
            'compatibility_verified' => (bool) ($v['compatibility_verified'] ?? false),
        ])->save();

        return response()->json(['success' => true, 'message' => 'Catalogue part matched.', 'data' => $item->load('matchedPart.warehouseStock')]);
    }

    public function correctRequestItemDetails(Request $request, PartsRequest $partsRequest, PartsRequestItem $item): JsonResponse
    {
        abort_unless($item->parts_request_id === $partsRequest->id, 404);
        $v = $request->validate([
            'part_name' => ['required', 'string', 'max:200'],
            'brand' => ['nullable', 'string', 'max:120'],
            'part_number' => ['nullable', 'string', 'max:100'],
            'required_quantity' => ['required', 'integer', 'min:1', 'max:500'],
            'description' => ['nullable', 'string', 'max:1500'],
        ]);

        $before = $item->only(['part_name', 'brand', 'part_number', 'required_quantity', 'description']);
        $item->forceFill($v)->save();

        AuditLogger::log(
            'PARTS_REQUEST_ITEM_CORRECTED',
            'requests',
            "Super Admin corrected item #{$item->id} on {$partsRequest->request_number}.",
            $request->user(),
            PartsRequest::class,
            $partsRequest->id,
            ['before' => $before, 'after' => $v],
            $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Request item details updated (original AI suggestions preserved).',
            'data' => $item->fresh(),
        ]);
    }

    // --- Quotations (Admin side) ---
    public function quotationsIndex(Request $request): JsonResponse
    {
        $q = Quotation::query()
            ->with(['partsRequest:id,request_number,vehicle_brand_name,vehicle_model_name', 'technicianProfile:id,workshop_name,city', 'items', 'order:id,quotation_id,order_number,status'])
            ->latest('id');
        if ($request->filled('status')) {
            $q->where('status', $request->query('status'));
        }

        return response()->json(['success' => true, 'message' => 'Quotations retrieved.', 'data' => $q->get()]);
    }

    public function storeQuotation(Request $request): JsonResponse
    {
        $v = $request->validate([
            'parts_request_id' => ['required', 'exists:parts_requests,id'],
            'parent_quotation_id' => ['nullable', 'exists:quotations,id'],
            'gst_applicable' => ['nullable', 'boolean'],
            'gstin' => ['nullable', 'string', 'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/'],
            'courier_charges' => ['nullable', 'numeric', 'min:0'],
            'discount_amount' => ['nullable', 'numeric', 'min:0'],
            'valid_until' => ['nullable', 'date'],
            'terms_and_conditions' => ['nullable', 'string', 'max:2000'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
            'send_immediately' => ['boolean'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.parts_request_item_id' => ['nullable', 'exists:parts_request_items,id'],
            'items.*.part_id' => ['nullable', 'exists:parts,id'],
            'items.*.part_name' => ['required', 'string', 'max:200'],
            'items.*.brand' => ['nullable', 'string', 'max:120'],
            'items.*.part_number' => ['nullable', 'string', 'max:100'],
            'items.*.compatibility_details' => ['nullable', 'string', 'max:1000'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
            'items.*.gst_rate' => ['required', 'numeric', 'min:0', 'max:28'],
            'items.*.source_type' => ['nullable', 'string', 'in:WAREHOUSE,VENDOR_PROCUREMENT'],
        ]);

        $pr = PartsRequest::query()->findOrFail($v['parts_request_id']);

        // Prevent duplicate active quotations for the same request unless explicitly creating a revision.
        if (empty($v['parent_quotation_id'])) {
            $activeExists = Quotation::query()
                ->where('parts_request_id', $pr->id)
                ->whereIn('status', ['SENT', 'REVISED', 'ACCEPTED'])
                ->exists();
            if ($activeExists) {
                return response()->json([
                    'success' => false,
                    'message' => 'A quotation has already been sent or accepted for this request.',
                ], 409);
            }
        }

        $validityDays = (int) (Setting::query()->where('key', 'quotation_validity_days')->value('value') ?: 7);

        $quotation = DB::transaction(function () use ($v, $pr, $validityDays, $request) {
            $revision = 1;
            $parentId = $v['parent_quotation_id'] ?? null;
            if ($parentId) {
                $parent = Quotation::query()->findOrFail($parentId);
                $revision = $parent->revision_number + 1;
                if ($parent->status !== 'DECLINED') {
                    $parent->forceFill(['status' => 'REVISED'])->save();
                }
            }

            $subtotalPaise = 0;
            $gstTotalPaise = 0;
            $computedItems = [];

            $gstApplicable = array_key_exists('gst_applicable', $v) ? (bool) $v['gst_applicable'] : false;
            // Always source buyer GSTIN exclusively from the technician's saved profile (never auto-enables GST!)
            $profileGstin = trim((string) ($pr->technicianProfile?->gstin ?? ''));
            $gstin = $profileGstin !== '' ? strtoupper($profileGstin) : null;

            foreach ($v['items'] as $item) {
                // Allow Super Admin to adjust quoted quantity independently; original parts_request_items.required_quantity stays untouched!
                $qty = max(1, (int) $item['quantity']);

                // Exact integer-paise arithmetic prevents floating-point rounding drift
                $unitPaise = (int) round(((float) $item['unit_price']) * 100);
                $unit = round($unitPaise / 100, 2);
                $gstRate = $gstApplicable ? round((float) $item['gst_rate'], 2) : 0.0;

                $basePaise = $unitPaise * $qty;
                $gstPaise = $gstApplicable ? (int) round($basePaise * ($gstRate / 100)) : 0;
                $lineTotalPaise = $basePaise + $gstPaise;

                $subtotalPaise += $basePaise;
                $gstTotalPaise += $gstPaise;
                $computedItems[] = [
                    ...$item,
                    'quantity' => $qty,
                    'unit_price' => $unit,
                    'gst_rate' => $gstRate,
                    'gst_amount' => round($gstPaise / 100, 2),
                    'line_total' => round($lineTotalPaise / 100, 2),
                    'source_type' => $item['source_type'] ?? 'WAREHOUSE',
                ];
            }

            $courierPaise = (int) round(((float) ($v['courier_charges'] ?? 0)) * 100);
            $discountPaise = (int) round(((float) ($v['discount_amount'] ?? 0)) * 100);
            $grandPaise = max(0, $subtotalPaise + $gstTotalPaise + $courierPaise - $discountPaise);

            $subtotal = round($subtotalPaise / 100, 2);
            $gstTotal = round($gstTotalPaise / 100, 2);
            $courier = round($courierPaise / 100, 2);
            $discount = round($discountPaise / 100, 2);
            $grand = round($grandPaise / 100, 2);
            $sendNow = (bool) ($v['send_immediately'] ?? true);

            $qNo = 'QT-'.now()->format('Ymd').'-R'.$revision.'-'.strtoupper(Str::random(4));
            $quote = Quotation::query()->create([
                'quotation_number' => $qNo,
                'parts_request_id' => $pr->id,
                'technician_profile_id' => $pr->technician_profile_id,
                'revision_number' => $revision,
                'parent_quotation_id' => $parentId,
                'subtotal' => round($subtotal, 2),
                'gst_applicable' => $gstApplicable,
                'gstin' => $gstin,
                'gst_total' => $gstApplicable ? round($gstTotal, 2) : 0,
                'courier_charges' => $courier,
                'discount_amount' => $discount,
                'grand_total' => $grand,
                'valid_until' => $v['valid_until'] ?? now()->addDays($validityDays)->toDateString(),
                'status' => $sendNow ? 'SENT' : 'DRAFT',
                'terms_and_conditions' => $v['terms_and_conditions'] ?? null,
                'admin_notes' => $v['admin_notes'] ?? null,
                'sent_at' => $sendNow ? now() : null,
                'created_by' => $request->user()->id,
            ]);

            foreach ($computedItems as $ci) {
                QuotationItem::query()->create([
                    'quotation_id' => $quote->id,
                    'parts_request_item_id' => $ci['parts_request_item_id'] ?? null,
                    'part_id' => $ci['part_id'] ?? null,
                    'part_name' => $ci['part_name'],
                    'brand' => $ci['brand'] ?? null,
                    'part_number' => $ci['part_number'] ?? null,
                    'compatibility_details' => $ci['compatibility_details'] ?? null,
                    'quantity' => $ci['quantity'],
                    'unit_price' => $ci['unit_price'],
                    'gst_rate' => $ci['gst_rate'],
                    'gst_amount' => $ci['gst_amount'],
                    'line_total' => $ci['line_total'],
                    'source_type' => $ci['source_type'],
                ]);
            }

            if ($sendNow) {
                $pr->forceFill(['status' => 'QUOTED'])->save();
                $techUserId = $pr->technicianProfile->user_id;
                NotificationService::notifyUser($techUserId, 'QUOTATION_RECEIVED', 'New Quotation Ready', "Quotation {$qNo} for {$pr->request_number} is ready for review (Rs. {$grand}).", 'info', '/technician/quotations');

                $actor = $request->user();
                $quoteId = $quote->id;
                $reqNo = $pr->request_number;
                $grandFmt = number_format((float) $grand, 2);
                DB::afterCommit(function () use ($actor, $techUserId, $qNo, $reqNo, $grandFmt, $quoteId) {
                    $this->chatService->postPrivateOrderMessage(
                        $actor,
                        $techUserId,
                        "🧾 New Quotation {$qNo} sent for {$reqNo} (Total: Rs. {$grandFmt}). [[QUOTATION:{$quoteId}]]",
                    );
                });
            }

            AuditLogger::log('QUOTATION_CREATED', 'quotations', "Created quotation {$qNo} (rev {$revision}) for {$pr->request_number}.", $request->user(), Quotation::class, $quote->id, null, $request);

            return $quote->load('items');
        });

        return response()->json(['success' => true, 'message' => 'Quotation created.', 'data' => $quotation], 201);
    }

    public function uploadActualPartPhoto(Request $request, Quotation $quotation, QuotationItem $item): JsonResponse
    {
        abort_unless($item->quotation_id === $quotation->id, 404);
        $request->validate(['file' => ['required', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp']]);

        try {
            $stored = $this->mediaService->store($request->file('file'), "quotations/{$quotation->id}", 'image');
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $photos = $item->actual_part_photos ?? [];
        $photos[] = [
            'id' => Str::uuid()->toString(),
            'file_path' => $stored['file_path'],
            'original_name' => $stored['original_name'],
            'mime_type' => $stored['mime_type'],
        ];
        $item->forceFill(['actual_part_photos' => $photos])->save();

        return response()->json(['success' => true, 'message' => 'Actual part photo uploaded.', 'data' => $item], 201);
    }

    public function streamActualPartPhoto(Request $request, Quotation $quotation, QuotationItem $item, string $photoId): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user->isSuperAdmin() || $quotation->technician_profile_id === $user->technicianProfile?->id, 403);
        abort_unless($item->quotation_id === $quotation->id, 404);

        $photo = collect($item->actual_part_photos ?? [])->firstWhere('id', $photoId);
        abort_unless($photo, 404);

        return $this->mediaService->stream($photo['file_path'], $photo['original_name'], $photo['mime_type']);
    }
}
