<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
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

        $query = Vendor::query()->withCount(['documents', 'visits', 'stock'])->latest('id');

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
                    ->orWhere('gstin', 'like', "%{$search}%");
            });
        }

        $p = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Vendors retrieved.',
            'data' => $p->items(),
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

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'min:2', 'max:150'],
            'shop_name' => ['required', 'string', 'min:2', 'max:180'],
            'mobile' => ['required', 'string', 'min:8', 'max:20'],
            'alternate_mobile' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['required', 'string', 'min:5', 'max:1000'],
            'city' => ['required', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'state' => ['required', 'string', 'max:100'],
            'pincode' => ['nullable', 'string', 'max:12'],
            'business_details' => ['nullable', 'string', 'max:2000'],
            'gstin' => ['nullable', 'string', 'max:20'],
            'physical_visit_date' => ['nullable', 'date'],
            'admin_verification_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $code = 'VND-'.now()->format('Y').'-'.strtoupper(Str::random(5));

        $vendor = Vendor::query()->create([
            ...$validated,
            'vendor_code' => $code,
            'status' => 'IDENTIFIED',
            'created_by' => $request->user()->id,
        ]);

        AuditLogger::log('VENDOR_CREATED', 'vendors', "Created vendor {$vendor->shop_name} ({$code}).", $request->user(), Vendor::class, $vendor->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => 'Vendor profile created. Vendors do not receive login access.',
            'data' => $vendor,
        ], 201);
    }

    public function show(Vendor $vendor): JsonResponse
    {
        $vendor->load(['documents', 'visits.conductor:id,name', 'stock.part:id,name,brand,part_number', 'verifier:id,name']);

        return response()->json([
            'success' => true,
            'message' => 'Vendor details retrieved.',
            'data' => $vendor,
        ]);
    }

    public function update(Request $request, Vendor $vendor): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => ['sometimes', 'string', 'min:2', 'max:150'],
            'shop_name' => ['sometimes', 'string', 'min:2', 'max:180'],
            'mobile' => ['sometimes', 'string', 'min:8', 'max:20'],
            'alternate_mobile' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['sometimes', 'string', 'min:5', 'max:1000'],
            'city' => ['sometimes', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'state' => ['sometimes', 'string', 'max:100'],
            'pincode' => ['nullable', 'string', 'max:12'],
            'business_details' => ['nullable', 'string', 'max:2000'],
            'gstin' => ['nullable', 'string', 'max:20'],
            'physical_visit_date' => ['nullable', 'date'],
            'admin_verification_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $vendor->fill($validated)->save();
        AuditLogger::log('VENDOR_UPDATED', 'vendors', "Updated vendor {$vendor->shop_name}.", $request->user(), Vendor::class, $vendor->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => 'Vendor updated.',
            'data' => $vendor->fresh(),
        ]);
    }

    public function updateStatus(Request $request, Vendor $vendor): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:IDENTIFIED,VISIT_SCHEDULED,UNDER_REVIEW,VERIFIED,REJECTED,INACTIVE'],
            'notes' => ['nullable', 'string', 'max:1500', 'required_if:status,REJECTED,INACTIVE'],
            'physical_visit_date' => ['nullable', 'date'],
        ]);

        $from = $vendor->status;
        $to = $validated['status'];

        $allowed = [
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
                'message' => "Invalid vendor status transition from {$from} to {$to}.",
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
            }
            $vendor->forceFill($updates)->save();

            AuditLogger::log('VENDOR_STATUS_UPDATED', 'vendors', "Vendor {$vendor->shop_name}: {$from} -> {$to}.", $request->user(), Vendor::class, $vendor->id, ['from' => $from, 'to' => $to, 'notes' => $validated['notes'] ?? null], $request);
            NotificationService::notifySuperAdmins('VENDOR_VERIFICATION_UPDATED', "Vendor {$to}", "{$vendor->shop_name} moved to {$to}.", $to === 'VERIFIED' ? 'success' : 'info', "/admin/vendors/{$vendor->id}");
        });

        return response()->json([
            'success' => true,
            'message' => "Vendor status updated to {$to}.",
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
            } elseif ($validated['outcome'] === 'REJECTED') {
                $vendor->status = 'REJECTED';
            }
            $vendor->save();

            AuditLogger::log('VENDOR_VISIT_LOGGED', 'vendors', "Logged physical visit ({$validated['outcome']}) for {$vendor->shop_name}.", $request->user(), VendorVisit::class, $visit->id, null, $request);

            return $visit;
        });

        return response()->json([
            'success' => true,
            'message' => 'Vendor physical visit recorded.',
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

        AuditLogger::log('VENDOR_DOCUMENT_UPLOADED', 'vendors', "Uploaded {$doc->document_type} for {$vendor->shop_name}.", $request->user(), VendorDocument::class, $doc->id, null, $request);

        return response()->json(['success' => true, 'message' => 'Vendor document uploaded privately.', 'data' => $doc], 201);
    }

    public function streamDocument(Request $request, Vendor $vendor, VendorDocument $document): StreamedResponse
    {
        abort_unless($document->vendor_id === $vendor->id, 404);

        return $this->mediaService->stream($document->file_path, $document->original_name, $document->mime_type, $request->boolean('download'));
    }
}
