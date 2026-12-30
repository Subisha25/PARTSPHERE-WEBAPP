<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\DeliveryEvidence;
use App\Models\Dispute;
use App\Models\Order;
use App\Models\PackingEvidence;
use App\Models\Shipment;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\ChatService;
use App\Services\InvoiceService;
use App\Services\NotificationService;
use App\Services\PrivateMediaService;
use App\Services\StockService;
use App\Services\VideoDurationService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FulfilmentAndDisputeController extends Controller
{
    public function __construct(
        private readonly PrivateMediaService $mediaService,
        private readonly StockService $stockService,
        private readonly InvoiceService $invoiceService,
        private readonly ChatService $chatService,
        private readonly VideoDurationService $videoDurationService,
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
        if (! in_array($order->status, ['CONFIRMED', 'PAYMENT_VERIFIED', 'PACKING', 'READY_FOR_DISPATCH'], true)) {
            return response()->json(['success' => false, 'message' => "Packing evidence cannot be uploaded while order status is {$order->status}."], 422);
        }

        $v = $request->validate([
            'evidence_type' => ['required', 'string', 'in:ACTUAL_PART_PHOTO,PACKING_VIDEO,PACKAGE_PHOTO'],
            'part_verified' => ['boolean'],
            'part_number_verified' => ['boolean'],
            'quantity_verified' => ['boolean'],
            'condition_verified' => ['boolean'],
            'capture_source' => ['nullable', 'string', 'in:UPLOAD,CAMERA'],
            'replace' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'duration_seconds' => ['nullable', 'numeric', 'min:0'],
            'file' => ['required', 'file', 'max:'.((int) config('partsphere.max_video_upload_mb', 1024) * 1024)], // Configurable (default 1024 MB)
        ]);

        if ($v['evidence_type'] === 'PACKING_VIDEO') {
            $realPath = $request->file('file')->getRealPath();
            $detectedDuration = $realPath ? $this->videoDurationService->getDurationSeconds($realPath) : null;
            $checkDuration = $detectedDuration ?? (isset($v['duration_seconds']) ? (float) $v['duration_seconds'] : null);
            if ($this->videoDurationService->exceedsLimit($checkDuration)) {
                return response()->json([
                    'success' => false,
                    'message' => sprintf(
                        'Packing video duration (%.1fs) exceeds the maximum allowed 15 seconds. Please trim it to 15 seconds or shorter.',
                        $checkDuration,
                    ),
                ], 422);
            }
        }

        $mode = $v['evidence_type'] === 'PACKING_VIDEO' ? 'video' : 'image';
        try {
            $stored = $this->mediaService->store($request->file('file'), "packing/{$order->id}", $mode);
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $record = DB::transaction(function () use ($order, $v, $stored, $request) {
            if ($v['evidence_type'] === 'PACKING_VIDEO' && $request->boolean('replace')) {
                $existingVideos = PackingEvidence::query()
                    ->where('order_id', $order->id)
                    ->where('evidence_type', 'PACKING_VIDEO')
                    ->get();
                foreach ($existingVideos as $old) {
                    if ($old->file_path && Storage::disk($old->disk ?: PrivateMediaService::DISK)->exists($old->file_path)) {
                        Storage::disk($old->disk ?: PrivateMediaService::DISK)->delete($old->file_path);
                    }
                    $old->delete();
                }
            }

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

            if (in_array($order->status, ['PAYMENT_VERIFIED', 'CONFIRMED'], true) || $v['evidence_type'] === 'PACKING_VIDEO') {
                $order->forceFill([
                    'packed_at' => $order->packed_at ?? now(),
                ])->save();
                $this->invoiceService->syncOrderInvoiceIfExists($order->fresh(['shipment']));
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
        if (! in_array($order->status, ['CONFIRMED', 'PAYMENT_VERIFIED', 'PACKING', 'READY_FOR_DISPATCH'], true)) {
            return response()->json(['success' => false, 'message' => "Order cannot be marked SHIPPED while status is {$order->status}."], 422);
        }

        // Strict requirement: actual PACKING_VIDEO MUST exist before marking SHIPPED!
        $hasPackingVideo = PackingEvidence::query()
            ->where('order_id', $order->id)
            ->where('evidence_type', 'PACKING_VIDEO')
            ->exists();
        if (! $hasPackingVideo) {
            return response()->json([
                'success' => false,
                'message' => 'Upload the packing video before marking this order as SHIPPED.',
            ], 422);
        }

        $v = $request->validate([
            'courier_company' => ['nullable', 'string', 'max:120'],
            'tracking_number' => ['nullable', 'string', 'max:120'],
            'dispatch_date' => ['nullable', 'date_format:Y-m-d'],
            'estimated_delivery_date' => ['nullable', 'date_format:Y-m-d'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ], [
            'dispatch_date.date_format' => 'Please enter a valid shipped date (YYYY-MM-DD).',
            'estimated_delivery_date.date_format' => 'Please enter a valid estimated delivery date (YYYY-MM-DD).',
        ]);

        try {
            $shipment = DB::transaction(function () use ($order, $v, $request) {
                $lockedOrder = Order::query()->with('items', 'technicianProfile')->whereKey($order->id)->lockForUpdate()->firstOrFail();

                if (! in_array($lockedOrder->status, ['CONFIRMED', 'PAYMENT_VERIFIED', 'PACKING', 'READY_FOR_DISPATCH'], true)) {
                    throw new InvalidArgumentException("Order cannot be marked SHIPPED while status is {$lockedOrder->status}.");
                }

                if (Shipment::query()->where('order_id', $lockedOrder->id)->exists()) {
                    throw new InvalidArgumentException('A shipment has already been created for this order.');
                }

                // Deduct reserved warehouse stock upon physical dispatch (supplier stock already deducted on confirmation)
                foreach ($lockedOrder->items as $item) {
                    if ($item->part_id && $item->reserved_quantity > 0) {
                        $partModel = \App\Models\Part::query()->find($item->part_id);
                        if (! $partModel || $partModel->part_source !== 'SUPPLIER_STOCK') {
                            $this->stockService->dispatchReservedForOrder($item->part_id, $item->reserved_quantity, $lockedOrder->id, $request->user());
                        }
                    }
                }

                $tz = (string) config('app.timezone', 'UTC');
                $rawCourier = trim((string) ($v['courier_company'] ?? ''));
                $rawTracking = trim((string) ($v['tracking_number'] ?? ''));
                $courier = $rawCourier !== '' ? $rawCourier : null;
                $tracking = $rawTracking !== '' ? $rawTracking : null;
                $shipDate = ! empty($v['dispatch_date'])
                    ? Carbon::createFromFormat('Y-m-d', $v['dispatch_date'], $tz)->toDateString()
                    : now($tz)->toDateString();
                $shippedTimestamp = Carbon::createFromFormat('Y-m-d', $shipDate, $tz)
                    ->setTimeFromTimeString(now($tz)->format('H:i:s'));

                $shipment = Shipment::query()->create([
                    'order_id' => $lockedOrder->id,
                    'courier_company' => $courier,
                    'tracking_number' => $tracking,
                    'dispatch_date' => $shipDate,
                    'estimated_delivery_date' => $v['estimated_delivery_date'] ?? null,
                    'status' => 'SHIPPED',
                    'notes' => $v['notes'] ?? null,
                    'dispatched_by' => $request->user()->id,
                ]);

                $lockedOrder->forceFill([
                    'status' => 'SHIPPED',
                    'packed_at' => $lockedOrder->packed_at ?? now($tz),
                    'dispatched_at' => $shippedTimestamp,
                    'shipped_at' => $shippedTimestamp,
                ])->save();

                PackingEvidence::query()
                    ->where('order_id', $lockedOrder->id)
                    ->whereNull('shipment_id')
                    ->update(['shipment_id' => $shipment->id]);

                $this->invoiceService->syncOrderInvoiceIfExists($lockedOrder->fresh(['shipment']));

                $shipSummaryParts = array_filter([
                    $courier,
                    $tracking ? "Tracking: {$tracking}" : null,
                ]);
                $shipSummary = count($shipSummaryParts) > 0 ? ' ('.implode(' • ', $shipSummaryParts).')' : '';

                $techUserId = $lockedOrder->technicianProfile->user_id;
                $orderDetailUrl = "/technician/orders/{$lockedOrder->id}";
                AuditLogger::log('ORDER_SHIPPED', 'fulfilment', "Order {$lockedOrder->order_number} marked SHIPPED{$shipSummary}.", $request->user(), Shipment::class, $shipment->id, null, $request);
                NotificationService::notifyUser($techUserId, 'ORDER_DISPATCHED', 'Order Shipped', "Order {$lockedOrder->order_number} has been SHIPPED{$shipSummary}. View packing video in Order Details.", 'info', $orderDetailUrl);

                $actor = $request->user();
                $orderNum = $lockedOrder->order_number;
                $packingVidId = PackingEvidence::query()
                    ->where('order_id', $lockedOrder->id)
                    ->where('evidence_type', 'PACKING_VIDEO')
                    ->latest('id')
                    ->value('id');
                $videoTag = $packingVidId ? " [[PACKING_VIDEO:{$packingVidId}]]" : '';
                DB::afterCommit(function () use ($actor, $techUserId, $orderNum, $shipSummary, $orderDetailUrl, $videoTag) {
                    $this->chatService->postPrivateOrderMessage(
                        $actor,
                        $techUserId,
                        "📦 Order {$orderNum} has been SHIPPED{$shipSummary}. View Order Details: {$orderDetailUrl}{$videoTag}",
                    );
                });

                return $shipment;
            });
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        } catch (\Throwable $e) {
            Log::error('Order dispatch failed unexpectedly', [
                'order_id' => $order->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unable to mark order as SHIPPED right now. Please try again.',
            ], 500);
        }

        return response()->json(['success' => true, 'message' => 'Order marked as SHIPPED and Technician notified.', 'data' => $shipment], 201);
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
            'duration_seconds' => ['nullable', 'numeric', 'min:0'],
            'file' => ['required', 'file', 'max:'.((int) config('partsphere.max_video_upload_mb', 1024) * 1024)],
        ]);

        if ($v['evidence_type'] === 'UNBOXING_VIDEO') {
            $realPath = $request->file('file')->getRealPath();
            $detectedDuration = $realPath ? $this->videoDurationService->getDurationSeconds($realPath) : null;
            $checkDuration = $detectedDuration ?? (isset($v['duration_seconds']) ? (float) $v['duration_seconds'] : null);
            if ($this->videoDurationService->exceedsLimit($checkDuration)) {
                return response()->json([
                    'success' => false,
                    'message' => sprintf(
                        'Unboxing video duration (%.1fs) exceeds the maximum allowed 15 seconds. Please trim it to 15 seconds or shorter.',
                        $checkDuration,
                    ),
                ], 422);
            }
        }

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

        if (! in_array($order->status, ['SHIPPED', 'DISPATCHED', 'DELIVERED'], true)) {
            return response()->json(['success' => false, 'message' => "Cannot confirm delivery while order status is {$order->status}."], 422);
        }

        $v = $request->validate([
            'review' => ['required_without:notes', 'nullable', 'string', 'min:5', 'max:2000'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'quantity_ok' => ['nullable', 'boolean'],
            'condition_ok' => ['nullable', 'boolean'],
        ], [
            'review.required_without' => 'Please enter a short delivery review before confirming delivery.',
            'review.min' => 'Delivery review must be at least 5 characters.',
        ]);

        $reviewText = trim((string) ($v['review'] ?? $v['notes'] ?? ''));
        if (mb_strlen($reviewText) < 5) {
            return response()->json([
                'success' => false,
                'message' => 'Please provide a delivery review (minimum 5 characters) before confirming delivery.',
                'errors' => ['review' => ['Delivery review is required.']],
            ], 422);
        }

        $hasEvidence = DeliveryEvidence::query()
            ->where('order_id', $order->id)
            ->where('evidence_type', 'UNBOXING_VIDEO')
            ->exists();
        if (! $hasEvidence) {
            return response()->json([
                'success' => false,
                'message' => 'Please upload the unboxing video before confirming delivery.',
            ], 422);
        }

        DB::transaction(function () use ($order, $reviewText, $request, $profile) {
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

            $lockedOrder = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            $autoComplete = strtoupper((string) ($lockedOrder->payment_status ?? 'PENDING')) === 'SUCCESS';
            $lockedOrder->forceFill([
                'status' => $autoComplete ? 'COMPLETED' : 'DELIVERED',
                'delivered_at' => $lockedOrder->delivered_at ?? now(),
                'completed_at' => $autoComplete ? ($lockedOrder->completed_at ?? now()) : $lockedOrder->completed_at,
                'technician_review' => $reviewText,
            ])->save();

            $freshOrder = $lockedOrder->fresh(['shipment']);
            $finalized = $this->invoiceService->finalizePaidInvoiceIfReady($freshOrder, $request->user());
            $finalInvoice = $finalized['invoice'];
            if (! $finalInvoice) {
                $this->invoiceService->syncOrderInvoiceIfExists($freshOrder);
            }

            $statusWord = $autoComplete ? 'COMPLETED' : 'DELIVERED';
            AuditLogger::log($autoComplete ? 'ORDER_COMPLETED' : 'DELIVERY_CONFIRMED', 'fulfilment', "Technician confirmed delivery for {$lockedOrder->order_number}. Status: {$statusWord}.", $request->user(), Order::class, $lockedOrder->id, ['review' => $reviewText], $request);
            NotificationService::notifySuperAdmins($autoComplete ? 'ORDER_COMPLETED' : 'DELIVERY_CONFIRMED', $autoComplete ? 'Order Completed — Delivered & Paid' : 'Order Delivered — Review Submitted', "Order {$lockedOrder->order_number} marked {$statusWord} by technician. Review: {$reviewText}", 'success', "/admin/orders/{$lockedOrder->id}");

            $actor = $request->user();
            $techUid = $profile->user_id;
            $orderNum = $lockedOrder->order_number;
            $adminOrderUrl = "/admin/orders/{$lockedOrder->id}";
            $unboxVidId = DeliveryEvidence::query()
                ->where('order_id', $lockedOrder->id)
                ->where('evidence_type', 'UNBOXING_VIDEO')
                ->latest('id')
                ->value('id');
            $videoTag = $unboxVidId ? " [[UNBOXING_VIDEO:{$unboxVidId}]]" : '';
            $invoiceTag = ($finalInvoice && $finalized['finalized_now']) ? " [[INVOICE:{$finalInvoice->id}]]" : '';
            $chatMsg = $autoComplete
                ? "Your Order Has Been Delivered\n{$orderNum}\nYou paid for this order successfully. {$adminOrderUrl}{$videoTag}{$invoiceTag}"
                : "Your Order Has Been Delivered\n{$orderNum} {$adminOrderUrl}{$videoTag}";
            DB::afterCommit(function () use ($actor, $techUid, $chatMsg) {
                $this->chatService->postPrivateOrderMessage($actor, $techUid, $chatMsg);
            });
        });

        $freshAfter = $order->fresh();
        return response()->json([
            'success' => true,
            'message' => $freshAfter->status === 'COMPLETED'
                ? 'Delivery confirmed and payment is already verified. Order status is now COMPLETED.'
                : 'Delivery confirmed. Order status is now DELIVERED.',
            'data' => $freshAfter,
        ]);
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
