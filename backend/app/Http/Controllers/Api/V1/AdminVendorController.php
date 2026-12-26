<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Part;
use App\Models\StockMovement;
use App\Models\Vendor;
use App\Models\VendorDocument;
use App\Models\VendorVisit;
use App\Services\AuditLogger;
use App\Services\NotificationService;
use App\Services\PrivateMediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminVendorController extends Controller
{
    public function __construct(private readonly PrivateMediaService $mediaService) {}

    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('per_page', 15), 5), 100);
        $search = trim((string) $request->query('search', ''));
        $status = trim((string) $request->query('status', ''));

        $query = Vendor::query()
            ->with(['documents:id,vendor_id,document_type,original_name,mime_type,file_size,capture_source,created_at', 'creator:id,name'])
            ->withCount(['documents', 'visits', 'stock'])
            ->latest('id');

        if ($status !== '') {
            $query->where('status', $status);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('vendor_code', 'like', "%{$search}%")
                    ->orWhere('shop_name', 'like', "%{$search}%")
                    ->orWhere('full_name', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('gstin', 'like', "%{$search}%")
                    ->orWhere('products_supplied', 'like', "%{$search}%")
                    ->orWhere('categories_supplied', 'like', "%{$search}%");
            });
        }

        $p = $query->paginate($perPage);

        $counts = DB::table('vendors')
            ->whereNull('deleted_at')
            ->select('status', DB::raw('COUNT(*) as aggregate'))
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        return response()->json([
            'success' => true,
            'message' => 'Suppliers retrieved.',
            'data' => $p->items(),
            'summary' => [
                'ALL' => array_sum(array_map('intval', $counts->all())),
                'PENDING' => (int) ($counts['PENDING'] ?? 0),
                'IDENTIFIED' => (int) ($counts['IDENTIFIED'] ?? 0),
                'VISIT_SCHEDULED' => (int) ($counts['VISIT_SCHEDULED'] ?? 0),
                'UNDER_REVIEW' => (int) ($counts['UNDER_REVIEW'] ?? 0),
                'VERIFIED' => (int) ($counts['VERIFIED'] ?? 0),
                'REJECTED' => (int) ($counts['REJECTED'] ?? 0),
                'INACTIVE' => (int) ($counts['INACTIVE'] ?? 0),
            ],
            'meta' => [
                'current_page' => $p->currentPage(),
                'last_page' => $p->lastPage(),
                'per_page' => $p->perPage(),
                'total' => $p->total(),
                'from' => $p->firstItem(),
                'to' => $p->lastItem(),
            ],
        ]);
    }

    /**
     * Super Admin-created suppliers become VERIFIED & Active directly without going through public approval.
     */
    public function store(Request $request): JsonResponse
    {
        $hasShop = $request->has('has_shop') ? $request->boolean('has_shop') : true;

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'min:2', 'max:150'],
            'shop_name' => [$hasShop ? 'required' : 'nullable', 'string', 'min:2', 'max:180'],
            'mobile' => ['required', 'string', 'regex:/^\d{10}$/'],
            'alternate_mobile' => ['nullable', 'string', 'regex:/^\d{10}$/'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['required', 'string', 'min:5', 'max:1000'],
            'city' => ['required', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'state' => ['required', 'string', 'max:100'],
            'pincode' => ['required', 'string', 'regex:/^\d{6}$/'],
            'business_type' => ['nullable', 'string', 'max:120'],
            'products_supplied' => ['nullable', 'string', 'max:2000'],
            'categories_supplied' => ['nullable', 'string', 'max:1500'],
            'business_details' => ['nullable', 'string', 'max:2000'],
            'gstin' => ['nullable', 'string', 'max:20'],
            'physical_visit_date' => ['nullable', 'date'],
            'admin_verification_notes' => ['nullable', 'string', 'max:2000'],
            'has_shop' => ['nullable', 'boolean'],
            'supplier_photo' => ['nullable', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
            'shop_photo' => ['nullable', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
            'business_proof' => ['nullable', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp,pdf'],
        ], [
            'mobile.regex' => 'Enter a valid 10-digit Indian mobile number.',
            'alternate_mobile.regex' => 'Enter a valid 10-digit alternate mobile number.',
            'pincode.regex' => 'Enter a valid 6-digit Indian pincode.',
            'shop_name.required' => 'Shop Name is required when the supplier has a shop.',
        ]);

        $code = 'SUP-'.now()->format('Y').'-'.strtoupper(Str::random(5));

        $vendorData = collect($validated)
            ->except(['has_shop', 'supplier_photo', 'shop_photo', 'business_proof'])
            ->all();
        if (empty($vendorData['shop_name'])) {
            $vendorData['shop_name'] = $validated['full_name'];
        }

        $vendor = DB::transaction(function () use ($vendorData, $code, $request) {
            $vendor = Vendor::query()->create([
                ...$vendorData,
                'vendor_code' => $code,
                'status' => 'VERIFIED',
                'application_source' => 'ADMIN',
                'created_by' => $request->user()->id,
                'verified_by' => $request->user()->id,
                'verified_at' => now(),
            ]);

            $fileMap = [
                'supplier_photo' => ['type' => 'IDENTITY_PROOF', 'mode' => 'image'],
                'shop_photo' => ['type' => 'SHOP_PHOTO', 'mode' => 'image'],
                'business_proof' => ['type' => 'GST_CERTIFICATE', 'mode' => 'doc'],
            ];
            foreach ($fileMap as $field => $cfg) {
                if ($request->hasFile($field)) {
                    $saved = $this->mediaService->store($request->file($field), "vendors/{$vendor->id}", $cfg['mode']);
                    VendorDocument::query()->create([
                        'vendor_id' => $vendor->id,
                        'document_type' => $cfg['type'],
                        ...$saved,
                        'capture_source' => 'UPLOAD',
                        'uploaded_by' => $request->user()->id,
                    ]);
                }
            }

            return $vendor;
        });

        AuditLogger::log('SUPPLIER_CREATED', 'suppliers', "Created active supplier {$vendor->shop_name} ({$code}) directly by Super Admin.", $request->user(), Vendor::class, $vendor->id, null, $request);

        if (! empty($vendor->email)) {
            NotificationService::sendBrandedEmailSafely(
                toEmail: $vendor->email,
                recipientName: $vendor->full_name,
                eventTitle: 'Supplier Profile Created & Active',
                eventMessage: "Your business ({$vendor->shop_name}) has been registered as a verified supplier on PARTSPHERE by our administrator. Note: Suppliers do not require login access.",
                eventType: 'SUPPLIER_VERIFIED',
                severity: 'success',
                details: [
                    'Supplier ID' => $vendor->vendor_code,
                    'Status' => 'Verified & Active',
                ],
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Supplier created and activated. Suppliers do not receive login access.',
            'data' => $vendor->fresh('documents'),
        ], 201);
    }

    /**
     * Complete Supplier Details & Stock Dashboard.
     */
    public function show(Vendor $vendor): JsonResponse
    {
        $vendor->load([
            'documents',
            'visits.conductor:id,name',
            'verifier:id,name',
            'creator:id,name',
            'purchaseOrders.items',
        ]);

        // All parts associated with this supplier (either directly via parts.vendor_id or via vendor_stock)
        $partIds = Part::query()->where('vendor_id', $vendor->id)->pluck('id')
            ->merge(DB::table('vendor_stock')->where('vendor_id', $vendor->id)->whereNull('deleted_at')->pluck('part_id'))
            ->unique()
            ->values();

        $soldByPart = OrderItem::query()
            ->whereIn('part_id', $partIds)
            ->whereHas('order', fn ($oq) => $oq->whereNotIn('status', ['CANCELLED']))
            ->select('part_id', DB::raw('SUM(quantity) as sold_qty'))
            ->groupBy('part_id')
            ->pluck('sold_qty', 'part_id');

        $parts = Part::query()
            ->with(['vendorStocks' => fn ($sq) => $sq->where('vendor_id', $vendor->id)])
            ->whereIn('id', $partIds)
            ->orderBy('name')
            ->get()
            ->map(function (Part $part) use ($soldByPart) {
                $vs = $part->vendorStocks->first();

                return [
                    'id' => $part->id,
                    'name' => $part->name,
                    'category_name' => $part->category_name,
                    'subcategory_name' => $part->subcategory_name,
                    'part_number' => $part->part_number,
                    'brand' => $part->brand,
                    'unit' => $part->unit,
                    'available_stock' => $vs ? (int) $vs->available_quantity : 0,
                    'sold_quantity' => (int) ($soldByPart[$part->id] ?? 0),
                    'purchase_price' => $vs ? (float) $vs->purchase_price : ($part->purchase_price !== null ? (float) $part->purchase_price : null),
                    'selling_price' => (float) $part->selling_price,
                    'stock_status' => $vs ? $vs->stock_status : $part->stock_status,
                    'is_active' => (bool) $part->is_active,
                    'images' => collect($part->images ?? [])->map(fn ($img) => [
                        'id' => $img['id'] ?? null,
                        'external_url' => $img['external_url'] ?? null,
                        'original_name' => $img['original_name'] ?? 'image.jpg',
                    ])->values(),
                ];
            })->values();

        $movements = StockMovement::query()
            ->with(['part:id,name,part_number', 'actor:id,name'])
            ->where('vendor_id', $vendor->id)
            ->latest('id')
            ->limit(100)
            ->get();

        $relatedOrderIds = OrderItem::query()
            ->whereIn('part_id', $partIds)
            ->pluck('order_id')
            ->unique()
            ->values();

        $orders = Order::query()
            ->with(['technicianProfile:id,workshop_name,city', 'items'])
            ->whereIn('id', $relatedOrderIds)
            ->latest('id')
            ->limit(50)
            ->get();

        $payload = $vendor->toArray();
        $payload['supplied_parts'] = $parts;
        $payload['stock_history'] = $movements;
        $payload['related_orders'] = $orders;
        $payload['summary'] = [
            'total_parts' => $parts->count(),
            'total_available_stock' => $parts->sum('available_stock'),
            'total_sold_quantity' => $parts->sum('sold_quantity'),
            'total_purchase_orders' => $vendor->purchaseOrders->count(),
            'total_related_orders' => $orders->count(),
        ];

        return response()->json([
            'success' => true,
            'message' => 'Supplier details retrieved.',
            'data' => $payload,
        ]);
    }

    public function update(Request $request, Vendor $vendor): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => ['sometimes', 'string', 'min:2', 'max:150'],
            'shop_name' => ['sometimes', 'string', 'min:2', 'max:180'],
            'mobile' => ['sometimes', 'string', 'regex:/^\d{10}$/'],
            'alternate_mobile' => ['nullable', 'string', 'regex:/^\d{10}$/'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['sometimes', 'string', 'min:5', 'max:1000'],
            'city' => ['sometimes', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'state' => ['sometimes', 'string', 'max:100'],
            'pincode' => ['nullable', 'string', 'regex:/^\d{6}$/'],
            'business_type' => ['nullable', 'string', 'max:120'],
            'products_supplied' => ['nullable', 'string', 'max:2000'],
            'categories_supplied' => ['nullable', 'string', 'max:1500'],
            'business_details' => ['nullable', 'string', 'max:2000'],
            'gstin' => ['nullable', 'string', 'max:20'],
            'physical_visit_date' => ['nullable', 'date'],
            'admin_verification_notes' => ['nullable', 'string', 'max:2000'],
        ], [
            'mobile.regex' => 'Enter a valid 10-digit Indian mobile number.',
            'alternate_mobile.regex' => 'Enter a valid 10-digit alternate mobile number.',
            'pincode.regex' => 'Enter a valid 6-digit Indian pincode.',
        ]);

        $vendor->fill($validated)->save();
        AuditLogger::log('SUPPLIER_UPDATED', 'suppliers', "Updated supplier {$vendor->shop_name}.", $request->user(), Vendor::class, $vendor->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => 'Supplier updated.',
            'data' => $vendor->fresh(),
        ]);
    }

    public function updateStatus(Request $request, Vendor $vendor): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:PENDING,IDENTIFIED,VISIT_SCHEDULED,UNDER_REVIEW,VERIFIED,REJECTED,INACTIVE'],
            'notes' => ['nullable', 'string', 'max:1500', 'required_if:status,REJECTED,INACTIVE'],
            'physical_visit_date' => ['nullable', 'date'],
        ]);

        $from = $vendor->status;
        $to = $validated['status'];

        $allowed = [
            'PENDING' => ['VISIT_SCHEDULED', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED', 'INACTIVE'],
            'IDENTIFIED' => ['VISIT_SCHEDULED', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED', 'INACTIVE'],
            'VISIT_SCHEDULED' => ['UNDER_REVIEW', 'VERIFIED', 'REJECTED', 'INACTIVE'],
            'UNDER_REVIEW' => ['VERIFIED', 'REJECTED', 'VISIT_SCHEDULED', 'INACTIVE'],
            'VERIFIED' => ['INACTIVE', 'UNDER_REVIEW'],
            'REJECTED' => ['UNDER_REVIEW', 'VISIT_SCHEDULED', 'INACTIVE'],
            'INACTIVE' => ['UNDER_REVIEW', 'VERIFIED'],
        ];

        if ($from !== $to && ! in_array($to, $allowed[$from] ?? [], true)) {
            return response()->json([
                'success' => false,
                'message' => "Invalid supplier status transition from {$from} to {$to}.",
            ], 422);
        }

        DB::transaction(function () use ($vendor, $validated, $to, $from, $request) {
            $updates = ['status' => $to];
            if (! empty($validated['notes'])) {
                $updates['admin_verification_notes'] = $validated['notes'];
            }
            if (! empty($validated['physical_visit_date'])) {
                $updates['physical_visit_date'] = $validated['physical_visit_date'];
            }
            if ($to === 'VERIFIED') {
                $updates['verified_at'] = now();
                $updates['verified_by'] = $request->user()->id;
                $updates['rejection_reason'] = null;
            } elseif ($to === 'REJECTED') {
                $updates['rejection_reason'] = $validated['notes'] ?? null;
            }
            $vendor->forceFill($updates)->save();

            AuditLogger::log('SUPPLIER_STATUS_UPDATED', 'suppliers', "Supplier {$vendor->shop_name}: {$from} -> {$to}.", $request->user(), Vendor::class, $vendor->id, ['from' => $from, 'to' => $to, 'notes' => $validated['notes'] ?? null], $request);
            NotificationService::notifySuperAdmins('SUPPLIER_VERIFICATION_UPDATED', "Supplier {$to}", "Supplier: {$vendor->shop_name} moved to {$to}.", $to === 'VERIFIED' ? 'success' : 'info', "/admin/suppliers/{$vendor->id}");
        });

        // Notify supplier via branded email (NO login credentials sent)
        $vendor->refresh();
        if (! empty($vendor->email) && in_array($to, ['VERIFIED', 'REJECTED'], true)) {
            NotificationService::sendBrandedEmailSafely(
                toEmail: $vendor->email,
                recipientName: $vendor->full_name,
                eventTitle: $to === 'VERIFIED' ? 'Supplier Application Approved' : 'Supplier Application Rejected',
                eventMessage: $to === 'VERIFIED'
                    ? "Congratulations! {$vendor->shop_name} ({$vendor->vendor_code}) has been verified and activated as an approved PARTSPHERE supplier. Note: Suppliers do not require login credentials."
                    : "Your supplier application for {$vendor->shop_name} ({$vendor->vendor_code}) was not approved. Reason: ".($vendor->rejection_reason ?? 'Not specified'),
                eventType: $to === 'VERIFIED' ? 'SUPPLIER_VERIFIED' : 'SUPPLIER_REJECTED',
                severity: $to === 'VERIFIED' ? 'success' : 'danger',
                details: array_filter([
                    'Supplier ID' => $vendor->vendor_code,
                    'Status' => $to === 'VERIFIED' ? 'Verified & Active' : 'Rejected',
                    'Reason' => $to === 'REJECTED' ? $vendor->rejection_reason : null,
                ]),
            );
        }

        return response()->json([
            'success' => true,
            'message' => "Supplier status updated to {$to}.",
            'data' => $vendor->fresh(),
        ]);
    }

    public function storeVisit(Request $request, Vendor $vendor): JsonResponse
    {
        $validated = $request->validate([
            'scheduled_date' => ['required', 'date'],
            'visited_date' => ['nullable', 'date'],
            'identity_verified' => ['boolean'],
            'shop_existence_verified' => ['boolean'],
            'parts_inspected' => ['boolean'],
            'part_numbers_checked' => ['boolean'],
            'outcome' => ['required', 'string', 'in:SCHEDULED,COMPLETED,APPROVED,REJECTED,FOLLOW_UP'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $visit = DB::transaction(function () use ($vendor, $validated, $request) {
            $visit = VendorVisit::query()->create([
                ...$validated,
                'vendor_id' => $vendor->id,
                'conducted_by' => $request->user()->id,
            ]);

            if (! empty($validated['visited_date'])) {
                $vendor->physical_visit_date = $validated['visited_date'];
            } elseif ($vendor->status === 'IDENTIFIED' && $validated['outcome'] === 'SCHEDULED') {
                $vendor->status = 'VISIT_SCHEDULED';
                $vendor->physical_visit_date = $validated['scheduled_date'];
            }
            if ($validated['outcome'] === 'APPROVED') {
                $vendor->status = 'VERIFIED';
                $vendor->verified_at = now();
                $vendor->verified_by = $request->user()->id;
                $vendor->rejection_reason = null;
            } elseif ($validated['outcome'] === 'REJECTED') {
                $vendor->status = 'REJECTED';
                $vendor->rejection_reason = $validated['notes'] ?? null;
            }
            $vendor->save();

            AuditLogger::log('SUPPLIER_VISIT_LOGGED', 'suppliers', "Logged physical visit ({$validated['outcome']}) for {$vendor->shop_name}.", $request->user(), VendorVisit::class, $visit->id, null, $request);

            return $visit;
        });

        return response()->json([
            'success' => true,
            'message' => 'Supplier physical visit recorded.',
            'data' => $visit->load('conductor:id,name'),
        ], 201);
    }

    public function uploadDocument(Request $request, Vendor $vendor): JsonResponse
    {
        $validated = $request->validate([
            'document_type' => ['required', 'string', 'in:IDENTITY_PROOF,SHOP_PHOTO,GST_CERTIFICATE,BUSINESS_CARD,OTHER'],
            'file' => ['required', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp,pdf'],
            'capture_source' => ['nullable', 'string', 'in:UPLOAD,CAMERA'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        try {
            $stored = $this->mediaService->store($request->file('file'), "vendors/{$vendor->id}", 'doc');
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $doc = VendorDocument::query()->create([
            'vendor_id' => $vendor->id,
            'document_type' => $validated['document_type'],
            ...$stored,
            'capture_source' => $validated['capture_source'] ?? 'UPLOAD',
            'notes' => $validated['notes'] ?? null,
            'uploaded_by' => $request->user()->id,
        ]);

        AuditLogger::log('SUPPLIER_DOCUMENT_UPLOADED', 'suppliers', "Uploaded {$doc->document_type} for {$vendor->shop_name}.", $request->user(), VendorDocument::class, $doc->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => 'Supplier document uploaded privately.',
            'data' => $doc,
        ], 201);
    }

    /**
     * Super Admin completes optional verification details (business address, shop Y/N, photos, proof)
     * and accepts or rejects a pending supplier application.
     */
    public function verifyWithDetails(Request $request, Vendor $vendor): JsonResponse
    {
        $hasShop = $request->boolean('has_shop');
        $v = $request->validate([
            'decision' => ['required', 'string', 'in:VERIFIED,REJECTED'],
            'address' => [$request->input('decision') === 'VERIFIED' ? 'required' : 'nullable', 'string', 'min:5', 'max:1000'],
            'city' => [$request->input('decision') === 'VERIFIED' ? 'required' : 'nullable', 'string', 'max:100'],
            'state' => [$request->input('decision') === 'VERIFIED' ? 'required' : 'nullable', 'string', 'max:100'],
            'pincode' => [$request->input('decision') === 'VERIFIED' ? 'required' : 'nullable', 'string', 'regex:/^\d{6}$/'],
            'physical_visit_date' => ['nullable', 'date'],
            'has_shop' => ['nullable', 'boolean'],
            'shop_name' => [$request->input('decision') === 'VERIFIED' && $hasShop ? 'required' : 'nullable', 'string', 'min:2', 'max:180'],
            'notes' => ['nullable', 'string', 'max:1500', 'required_if:decision,REJECTED'],
            'supplier_photo' => ['nullable', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
            'shop_photo' => ['nullable', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
            'business_proof' => ['nullable', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp,pdf'],
        ], [
            'shop_name.required' => 'Shop Name is required when the supplier has a shop.',
            'pincode.regex' => 'Enter a valid 6-digit Indian pincode.',
            'notes.required_if' => 'A rejection reason is required.',
        ]);

        if ($v['decision'] === 'VERIFIED') {
            $existingTypes = $vendor->documents()->pluck('document_type')->all();
            $hasSupplierPhoto = $request->hasFile('supplier_photo') || in_array('IDENTITY_PROOF', $existingTypes, true);
            $hasBusinessProof = $request->hasFile('business_proof') || in_array('GST_CERTIFICATE', $existingTypes, true);
            if (! $hasSupplierPhoto || ! $hasBusinessProof) {
                return response()->json([
                    'success' => false,
                    'message' => 'Both Supplier Photo and at least one Business Proof document are required to approve.',
                    'errors' => array_filter([
                        'supplier_photo' => ! $hasSupplierPhoto ? ['Supplier Photo is required.'] : null,
                        'business_proof' => ! $hasBusinessProof ? ['Business Proof is required.'] : null,
                    ]),
                ], 422);
            }
        }

        DB::transaction(function () use ($vendor, $v, $hasShop, $request) {
            $updates = [
                'status' => $v['decision'],
                'admin_verification_notes' => $v['notes'] ?? null,
            ];
            if (! empty($v['address'])) {
                $updates['address'] = trim($v['address']);
            }
            if (! empty($v['city'])) {
                $updates['city'] = trim($v['city']);
            }
            if (! empty($v['state'])) {
                $updates['state'] = trim($v['state']);
            }
            if (! empty($v['pincode'])) {
                $updates['pincode'] = trim($v['pincode']);
            }
            if (array_key_exists('physical_visit_date', $v) && $v['physical_visit_date']) {
                $updates['physical_visit_date'] = $v['physical_visit_date'];
            }
            if ($hasShop && ! empty($v['shop_name'])) {
                $updates['shop_name'] = trim($v['shop_name']);
            } elseif (! $hasShop) {
                $updates['shop_name'] = $vendor->full_name;
            }
            if ($v['decision'] === 'VERIFIED') {
                $updates['verified_at'] = now();
                $updates['verified_by'] = $request->user()->id;
                $updates['rejection_reason'] = null;
            } else {
                $updates['rejection_reason'] = $v['notes'] ?? null;
            }

            $vendor->forceFill($updates)->save();

            $fileMap = [
                'supplier_photo' => ['type' => 'IDENTITY_PROOF', 'mode' => 'image'],
                'shop_photo' => ['type' => 'SHOP_PHOTO', 'mode' => 'image'],
                'business_proof' => ['type' => 'GST_CERTIFICATE', 'mode' => 'doc'],
            ];
            foreach ($fileMap as $field => $cfg) {
                if ($request->hasFile($field)) {
                    $saved = $this->mediaService->store($request->file($field), "vendors/{$vendor->id}", $cfg['mode']);
                    VendorDocument::query()->create([
                        'vendor_id' => $vendor->id,
                        'document_type' => $cfg['type'],
                        ...$saved,
                        'capture_source' => 'UPLOAD',
                        'uploaded_by' => $request->user()->id,
                    ]);
                }
            }

            AuditLogger::log(
                $v['decision'] === 'VERIFIED' ? 'SUPPLIER_VERIFIED' : 'SUPPLIER_REJECTED',
                'suppliers',
                "Supplier {$vendor->full_name} ({$vendor->vendor_code}) marked {$v['decision']} by Super Admin.",
                $request->user(),
                Vendor::class,
                $vendor->id,
                ['has_shop' => $hasShop, 'notes' => $v['notes'] ?? null],
                $request,
            );
        });

        $vendor->refresh();
        if (! empty($vendor->email)) {
            NotificationService::sendBrandedEmailSafely(
                toEmail: $vendor->email,
                recipientName: $vendor->full_name,
                eventTitle: $v['decision'] === 'VERIFIED' ? 'Supplier Application Approved' : 'Supplier Application Rejected',
                eventMessage: $v['decision'] === 'VERIFIED'
                    ? "Congratulations! {$vendor->shop_name} ({$vendor->vendor_code}) has been verified and activated as an approved PARTSPHERE supplier."
                    : "Your supplier application ({$vendor->vendor_code}) was not approved. Reason: ".($vendor->rejection_reason ?? 'Not specified'),
                eventType: $v['decision'] === 'VERIFIED' ? 'SUPPLIER_VERIFIED' : 'SUPPLIER_REJECTED',
                severity: $v['decision'] === 'VERIFIED' ? 'success' : 'danger',
                details: array_filter([
                    'Supplier ID' => $vendor->vendor_code,
                    'Status' => $v['decision'] === 'VERIFIED' ? 'Verified & Active' : 'Rejected',
                    'Reason' => $v['decision'] === 'REJECTED' ? $vendor->rejection_reason : null,
                ]),
            );
        }

        return response()->json([
            'success' => true,
            'message' => $v['decision'] === 'VERIFIED' ? 'Supplier verified and activated.' : 'Supplier application rejected.',
            'data' => $vendor->fresh('documents'),
        ]);
    }

    public function streamDocument(Request $request, Vendor $vendor, VendorDocument $document): StreamedResponse
    {
        abort_unless($document->vendor_id === $vendor->id, 404);

        return $this->mediaService->stream($document->file_path, $document->original_name, $document->mime_type, $request->boolean('download'));
    }
}
