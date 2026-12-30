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
use App\Services\AiAssistantService;
use App\Services\AuditLogger;
use App\Services\ChatService;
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
        private readonly AiAssistantService $aiService,
        private readonly ChatService $chatService,
    ) {}

    public function aiStatus(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'AI assistant status loaded.',
            'data' => $this->aiService->status(),
        ]);
    }

    public function aiAnalyze(Request $request): JsonResponse
    {
        $maxAudioKb = ((int) config('vrepair_ai.max_audio_upload_mb', 25)) * 1024;
        $request->validate([
            'language' => ['nullable', 'string', 'in:ta,en'],
            'text' => ['nullable', 'string', 'max:2000'],
            'audio' => ['nullable', 'file', "max:{$maxAudioKb}"],
            'images' => ['nullable', 'array', 'max:6'],
            'images.*' => ['file', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
        ]);

        $language = (string) $request->input('language', 'ta');
        $text = trim((string) $request->input('text', ''));
        $transcriptResult = null;

        if ($request->hasFile('audio')) {
            $transcriptResult = $this->aiService->transcribeAudio($request->file('audio'), $language);
            if (! empty($transcriptResult['transcript'])) {
                $text = trim($text.' '.$transcriptResult['transcript']);
            }
        }

        $images = $request->file('images', []) ?: [];
        $analysis = $this->aiService->analyzePartRequest(is_array($images) ? $images : [$images], $text, $language);

        return response()->json([
            'success' => true,
            'message' => $language === 'en' ? $analysis['message_en'] : $analysis['message_ta'],
            'data' => [
                'ai_configured' => $analysis['configured'],
                'provider' => $analysis['provider'],
                'parsed_source' => $analysis['parsed_source'] ?? 'none',
                'transcript' => $transcriptResult['transcript'] ?? null,
                'transcript_status' => $transcriptResult,
                'extraction' => $analysis['extraction'],
                'summary_line' => $analysis['summary_line'] ?? null,
                'follow_up_ta' => $analysis['follow_up_ta'],
                'follow_up_en' => $analysis['follow_up_en'],
            ],
        ]);
    }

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

    public function profileSnapshot(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = $user->technicianProfile;

        $addressParts = array_filter([
            $profile?->workshop_address,
            $profile?->city,
            $profile?->district,
            $profile?->state,
            $profile?->pincode,
        ], fn ($p) => filled($p));

        $formattedAddress = implode(', ', $addressParts);
        $missing = [];
        if (blank($user->name)) {
            $missing[] = 'Full Name';
        }
        if (blank($user->mobile)) {
            $missing[] = 'Mobile Number';
        }
        if (blank($profile?->workshop_address)) {
            $missing[] = 'Workshop Address';
        }
        if (blank($profile?->city)) {
            $missing[] = 'City';
        }
        if (blank($profile?->state)) {
            $missing[] = 'State';
        }
        if (blank($profile?->pincode)) {
            $missing[] = 'Pincode';
        }

        return response()->json([
            'success' => true,
            'message' => 'Technician profile snapshot loaded.',
            'data' => [
                'name' => $user->name,
                'contact_name' => $user->name,
                'mobile' => $user->mobile,
                'email' => $user->email,
                'workshop_name' => $profile?->workshop_name,
                'workshop_address' => $profile?->workshop_address,
                'city' => $profile?->city,
                'district' => $profile?->district,
                'state' => $profile?->state,
                'pincode' => $profile?->pincode,
                'gstin' => $profile?->gstin,
                'formatted_address' => $formattedAddress,
                'missing_fields' => $missing,
                'is_complete' => count($missing) === 0,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = $user->technicianProfile;

        $v = $request->validate([
            'equipment_name' => ['nullable', 'string', 'max:200'],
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
            'urgency' => ['nullable', 'string', 'in:LOW,NORMAL,HIGH,URGENT'],
            'expected_budget' => ['nullable', 'numeric', 'min:0'],
            'remarks' => ['nullable', 'string', 'max:2000'],
            'delivery_address' => ['nullable', 'string', 'max:1000'],
            'contact_name' => ['nullable', 'string', 'max:120'],
            'contact_mobile' => ['nullable', 'string', 'max:20'],
            'submission_mode' => ['nullable', 'string', 'in:FORM,VOICE_AI'],
            'request_language' => ['nullable', 'string', 'in:ta,en'],
            'voice_transcript' => ['nullable', 'string', 'max:4000'],
            'ai_extraction' => ['nullable', 'array'],
            'ai_provider' => ['nullable', 'string', 'max:40'],
            'client_request_key' => ['nullable', 'string', 'max:64'],
            'items' => ['required', 'array', 'min:1', 'max:25'],
            'items.*.part_category_id' => ['nullable', 'exists:part_categories,id'],
            'items.*.equipment_name' => ['nullable', 'string', 'max:200'],
            'items.*.category_name' => ['nullable', 'string', 'max:150'],
            'items.*.subcategory_name' => ['nullable', 'string', 'max:150'],
            'items.*.matched_part_id' => ['nullable', 'integer', 'exists:parts,id'],
            'items.*.is_manual_part' => ['nullable', 'boolean'],
            'items.*.model_type' => ['nullable', 'string', 'max:150'],
            'items.*.part_name' => ['nullable', 'string', 'max:200'],
            'items.*.brand' => ['nullable', 'string', 'max:120'],
            'items.*.part_number' => ['nullable', 'string', 'max:100'],
            'items.*.required_quantity' => ['nullable', 'integer', 'min:1', 'max:500'],
            'items.*.expected_budget' => ['nullable', 'numeric', 'min:0'],
            'items.*.condition_preference' => ['nullable', 'string', 'max:40'],
            'items.*.description' => ['nullable', 'string', 'max:1500'],
            'items.*.ai_suggested_fields' => ['nullable', 'array'],
        ]);

        // Idempotency guard: avoid duplicate requests on double-clicks
        if (! empty($v['client_request_key'])) {
            $existing = PartsRequest::query()
                ->with('items')
                ->where('client_request_key', $v['client_request_key'])
                ->where('technician_profile_id', $profile->id)
                ->first();
            if ($existing) {
                return response()->json([
                    'success' => true,
                    'message' => 'Parts request already submitted.',
                    'data' => $existing,
                ], 200);
            }
        }

        // Auto-snapshot from the authenticated Technician's saved profile (never overwrite profile!)
        $profileAddress = implode(', ', array_filter([
            $profile?->workshop_address,
            $profile?->city,
            $profile?->district,
            $profile?->state,
            $profile?->pincode,
        ], fn ($p) => filled($p)));

        $contactName = trim((string) (($v['contact_name'] ?? '') ?: $user->name));
        $contactMobile = trim((string) (($v['contact_mobile'] ?? '') ?: $user->mobile));
        $deliveryAddress = trim((string) (($v['delivery_address'] ?? '') ?: $profileAddress));

        if ($contactName === '' || $contactMobile === '' || strlen($deliveryAddress) < 5) {
            return response()->json([
                'success' => false,
                'message' => 'Your profile is missing required contact or address details. Please update My Profile before submitting a parts request.',
            ], 422);
        }

        $created = DB::transaction(function () use ($v, $profile, $request, $contactName, $contactMobile, $deliveryAddress) {
            $reqNo = 'PR-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));

            $equip = $v['equipment_name'] ?? trim(($v['category_name'] ?? '').' '.($v['vehicle_brand_name'] ?? ($v['brand'] ?? '')).' '.($v['vehicle_model_name'] ?? ($v['model_type'] ?? '')));

            $pr = PartsRequest::query()->create([
                'request_number' => $reqNo,
                'technician_profile_id' => $profile->id,
                'equipment_name' => $equip ?: 'General Appliance',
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
                'urgency' => $v['urgency'] ?? 'NORMAL',
                'expected_budget' => $v['expected_budget'] ?? null,
                'remarks' => $v['remarks'] ?? null,
                'delivery_address' => $deliveryAddress,
                'contact_name' => $contactName,
                'contact_mobile' => $contactMobile,
                'status' => 'SUBMITTED',
                'submission_mode' => $v['submission_mode'] ?? 'FORM',
                'request_language' => $v['request_language'] ?? 'ta',
                'voice_transcript' => $v['voice_transcript'] ?? null,
                'ai_extraction' => $v['ai_extraction'] ?? null,
                'ai_provider' => $v['ai_provider'] ?? null,
                'client_request_key' => $v['client_request_key'] ?? null,
            ]);

            foreach ($v['items'] as $item) {
                $partName = trim((string) ($item['part_name'] ?? ''));
                if ($partName === '') {
                    $partName = trim(($item['category_name'] ?? ($v['category_name'] ?? 'Spare Part')).' (Image / Voice Request)');
                }

                PartsRequestItem::query()->create([
                    'parts_request_id' => $pr->id,
                    'part_category_id' => $item['part_category_id'] ?? null,
                    'equipment_name' => $item['equipment_name'] ?? $equip,
                    'category_name' => $item['category_name'] ?? ($v['category_name'] ?? null),
                    'subcategory_name' => $item['subcategory_name'] ?? ($v['subcategory_name'] ?? null),
                    'matched_part_id' => $item['matched_part_id'] ?? null,
                    'is_manual_part' => (bool) ($item['is_manual_part'] ?? empty($item['matched_part_id'])),
                    'model_type' => $item['model_type'] ?? ($v['model_type'] ?? null),
                    'part_name' => $partName,
                    'brand' => $item['brand'] ?? ($v['brand'] ?? null),
                    'part_number' => $item['part_number'] ?? null,
                    'required_quantity' => max(1, (int) ($item['required_quantity'] ?? 1)),
                    'expected_budget' => $item['expected_budget'] ?? null,
                    'condition_preference' => $item['condition_preference'] ?? 'ANY',
                    'description' => $item['description'] ?? null,
                    'ai_suggested_fields' => $item['ai_suggested_fields'] ?? null,
                ]);
            }

            AuditLogger::log('PARTS_REQUEST_SUBMITTED', 'requests', "Parts request {$reqNo} submitted by {$profile->workshop_name}.", $request->user(), PartsRequest::class, $pr->id, null, $request);
            NotificationService::notifySuperAdmins('PARTS_REQUEST_SUBMITTED', 'New Parts Request', "{$profile->workshop_name} submitted {$reqNo} ({$equip}).", 'warning', '/admin/parts-requests');

            $actor = $request->user();
            $techUserId = $actor->id;
            $prId = $pr->id;
            $firstPart = $v['items'][0]['part_name'] ?? 'Spare Part';
            $firstBrand = $v['items'][0]['brand'] ?? ($v['brand'] ?? '');
            $firstQty = max(1, (int) ($v['items'][0]['required_quantity'] ?? 1));
            $label = trim("{$firstBrand} {$firstPart}");
            DB::afterCommit(function () use ($actor, $techUserId, $reqNo, $label, $firstQty, $prId) {
                $this->chatService->postPrivateOrderMessage(
                    $actor,
                    $techUserId,
                    "New Parts Request – {$reqNo} | {$label} | Qty: {$firstQty} [[PARTS_REQUEST:{$prId}]]",
                );
            });

            return $pr->load('items');
        });

        return response()->json(['success' => true, 'message' => 'Parts request submitted.', 'data' => $created], 201);
    }

    public function uploadItemPhoto(Request $request, PartsRequest $partsRequest, PartsRequestItem $item): JsonResponse
    {
        abort_unless($partsRequest->technician_profile_id === $request->user()->technicianProfile->id, 403);
        abort_unless($item->parts_request_id === $partsRequest->id, 404);

        $request->validate([
            'photo_type' => ['nullable', 'string', 'max:50'],
            'file' => ['required', 'file', 'max:10240', 'mimes:jpg,jpeg,png,webp,gif'],
        ], [
            'file.required' => 'Please upload a reference image.',
            'file.mimes' => 'Only supported image formats (JPG, JPEG, PNG, WEBP, GIF) are allowed.',
            'file.max' => 'Image file size must be 10 MB or smaller.',
        ]);

        $photoType = strtolower(trim((string) ($request->input('photo_type') ?: 'reference')));
        if ($photoType === '') {
            $photoType = 'reference';
        }

        try {
            $stored = $this->mediaService->store($request->file('file'), "requests/{$partsRequest->id}", 'image');
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $photos = $item->photos ?? [];
        $photos[] = [
            'id' => Str::uuid()->toString(),
            'photo_type' => $photoType,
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

    public function uploadVoiceRecording(Request $request, PartsRequest $partsRequest): JsonResponse
    {
        abort_unless($partsRequest->technician_profile_id === $request->user()->technicianProfile->id, 403);
        $maxAudioKb = ((int) config('vrepair_ai.max_audio_upload_mb', 25)) * 1024;

        $request->validate([
            'file' => ['required', 'file', "max:{$maxAudioKb}"],
            'item_id' => ['nullable', 'integer'],
            'image_id' => ['nullable', 'string', 'max:64'],
            'transcript' => ['nullable', 'string', 'max:2000'],
            'duration_seconds' => ['nullable', 'numeric', 'min:0', 'max:600'],
        ]);

        try {
            $stored = $this->mediaService->store($request->file('file'), "requests/{$partsRequest->id}/voice", 'audio');
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $voiceRecord = [
            'id' => Str::uuid()->toString(),
            'file_path' => $stored['file_path'],
            'original_name' => $stored['original_name'],
            'mime_type' => $stored['mime_type'],
            'file_size' => $stored['file_size'],
            'item_id' => $request->input('item_id') ? (int) $request->input('item_id') : null,
            'image_id' => $request->input('image_id') ?: null,
            'transcript' => $request->input('transcript') ?: null,
            'duration_seconds' => $request->input('duration_seconds') ? (float) $request->input('duration_seconds') : null,
            'uploaded_at' => now()->toIso8601String(),
        ];

        $recordings = $partsRequest->voice_recordings ?? [];
        $recordings[] = $voiceRecord;
        $partsRequest->forceFill(['voice_recordings' => $recordings])->save();

        if (! empty($voiceRecord['item_id'])) {
            $item = PartsRequestItem::query()
                ->where('parts_request_id', $partsRequest->id)
                ->find($voiceRecord['item_id']);
            if ($item) {
                $notes = $item->voice_notes ?? [];
                $notes[] = $voiceRecord;
                $item->forceFill(['voice_notes' => $notes])->save();
            }
        }

        // Link the same private audio file directly to the ONE consolidated [[PARTS_REQUEST:{id}]] chat message
        $tag = "[[PARTS_REQUEST:{$partsRequest->id}]]";
        $chatMsg = \App\Models\Message::query()
            ->where('body', 'like', "%{$tag}%")
            ->whereHas('conversation.participants', fn ($q) => $q->where('user_id', $request->user()->id))
            ->latest('id')
            ->first();
        if ($chatMsg) {
            $alreadyLinked = \App\Models\MessageAttachment::query()
                ->where('message_id', $chatMsg->id)
                ->where('file_path', $stored['file_path'])
                ->exists();
            if (! $alreadyLinked) {
                \App\Models\MessageAttachment::query()->create([
                    'message_id' => $chatMsg->id,
                    'disk' => $stored['disk'],
                    'file_path' => $stored['file_path'],
                    'original_name' => $stored['original_name'],
                    'mime_type' => $stored['mime_type'],
                    'file_size' => $stored['file_size'],
                ]);
            }
        }

        return response()->json(['success' => true, 'message' => 'Voice recording saved.', 'data' => $voiceRecord], 201);
    }

    public function streamVoiceRecording(Request $request, PartsRequest $partsRequest, string $voiceId): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user->isSuperAdmin() || $partsRequest->technician_profile_id === $user->technicianProfile?->id, 403);

        $rec = collect($partsRequest->voice_recordings ?? [])->firstWhere('id', $voiceId);
        abort_unless($rec, 404);

        return $this->mediaService->stream($rec['file_path'], $rec['original_name'], $rec['mime_type']);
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
                        'status' => 'REJECTED',
                        'technician_response_notes' => $v['notes'] ?? null,
                        'responded_at' => now(),
                    ])->save();
                    $quotation->partsRequest->forceFill(['status' => 'QUOTATION_REJECTED'])->save();
                    AuditLogger::log('QUOTATION_REJECTED', 'quotations', "Quotation {$quotation->quotation_number} rejected by technician.", $request->user(), Quotation::class, $quotation->id, null, $request);
                    NotificationService::notifySuperAdmins('QUOTATION_REJECTED', 'Quotation Rejected', "Technician rejected {$quotation->quotation_number}. No order created.", 'warning', '/admin/parts-requests');

                    $actor = $request->user();
                    $techUid = $actor->id;
                    $qNo = $quotation->quotation_number;
                    $qId = $quotation->id;
                    DB::afterCommit(function () use ($actor, $techUid, $qNo, $qId) {
                        $this->chatService->postPrivateOrderMessage(
                            $actor,
                            $techUid,
                            "❌ Quotation {$qNo} was REJECTED by technician. [[QUOTATION:{$qId}]]",
                        );
                    });

                    return ['quotation' => $quotation->fresh(), 'order' => null, 'invoice' => null, 'proforma_invoice' => null];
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

                // ACCEPT -> Confirm order, lock quotation & stock row, reserve/deduct once, generate single invoice!
                $lockedQuote = Quotation::query()->whereKey($quotation->id)->lockForUpdate()->firstOrFail();
                if (! in_array($lockedQuote->status, ['SENT', 'REVISED'], true)) {
                    throw new InvalidArgumentException("Quotation cannot be accepted while status is {$lockedQuote->status}.");
                }
                if (Order::query()->where('quotation_id', $lockedQuote->id)->exists()) {
                    throw new InvalidArgumentException('An order has already been created for this quotation.');
                }

                $orderNo = 'ORD-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));
                $gstApplicable = (bool) ($lockedQuote->gst_applicable ?? ((float) $lockedQuote->gst_total > 0));
                $buyerGstin = trim((string) ($lockedQuote->gstin ?: ($lockedQuote->partsRequest?->technicianProfile?->gstin ?? '')));
                $order = Order::query()->create([
                    'order_number' => $orderNo,
                    'quotation_id' => $lockedQuote->id,
                    'parts_request_id' => $lockedQuote->parts_request_id,
                    'technician_profile_id' => $lockedQuote->technician_profile_id,
                    'subtotal' => $lockedQuote->subtotal,
                    'gst_applicable' => $gstApplicable,
                    'gstin' => $buyerGstin !== '' ? strtoupper($buyerGstin) : null,
                    'gst_total' => $gstApplicable ? $lockedQuote->gst_total : 0,
                    'courier_charges' => $lockedQuote->courier_charges,
                    'discount_amount' => $lockedQuote->discount_amount,
                    'grand_total' => $lockedQuote->grand_total,
                    'delivery_address' => $lockedQuote->partsRequest->delivery_address,
                    'contact_name' => $lockedQuote->partsRequest->contact_name,
                    'contact_mobile' => $lockedQuote->partsRequest->contact_mobile,
                    'status' => 'CONFIRMED',
                    'payment_status' => 'PENDING',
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

                // Generate EXACTLY ONE consolidated invoice per confirmed order.
                $singleInvoice = $this->invoiceService->generateSingleOrderInvoice($order, $request->user());

                AuditLogger::log('QUOTATION_ACCEPTED', 'quotations', "Quotation {$lockedQuote->quotation_number} accepted. Order {$orderNo} and Invoice {$singleInvoice->invoice_number} generated.", $request->user(), Order::class, $order->id, null, $request);
                NotificationService::notifySuperAdmins('QUOTATION_ACCEPTED', 'Quotation Accepted & Order Confirmed', "Order {$orderNo} confirmed. Invoice {$singleInvoice->invoice_number} generated (Payment PENDING).", 'success', "/admin/orders/{$order->id}");
                NotificationService::notifyUser($request->user()->id, 'ORDER_CONFIRMED', 'Order Confirmed & Invoice Ready', "Order {$orderNo} is confirmed. Invoice {$singleInvoice->invoice_number} is available under My Orders.", 'success', '/technician/orders');

                $actor = $request->user();
                $techUid = $actor->id;
                $qNo = $lockedQuote->quotation_number;
                $ordId = $order->id;
                DB::afterCommit(function () use ($actor, $techUid, $qNo, $orderNo, $ordId) {
                    $this->chatService->postPrivateOrderMessage(
                        $actor,
                        $techUid,
                        "✅ Quotation {$qNo} ACCEPTED! Order {$orderNo} confirmed. [[ORDER:{$ordId}]]",
                    );
                });

                return ['quotation' => $lockedQuote->fresh(), 'order' => $order->load('items'), 'invoice' => $singleInvoice, 'proforma_invoice' => $singleInvoice];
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
