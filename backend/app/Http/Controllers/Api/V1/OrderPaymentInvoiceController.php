<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\Part;
use App\Models\Payment;
use App\Models\PaymentVerification;
use App\Models\Setting;
use App\Services\AuditLogger;
use App\Services\ChatService;
use App\Services\InvoiceService;
use App\Services\NotificationService;
use App\Services\PrivateMediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderPaymentInvoiceController extends Controller
{
    public function __construct(
        private readonly InvoiceService $invoiceService,
        private readonly PrivateMediaService $mediaService,
        private readonly ChatService $chatService,
    ) {}

    // --- Orders ---
    public function adminOrders(Request $request): JsonResponse
    {
        $tab = strtolower(trim((string) $request->query('tab', 'all')));
        $search = trim((string) $request->query('search', ''));
        $perPage = min(max((int) $request->integer('per_page', 50), 1), 100);

        $baseQuery = Order::query()
            ->with([
                'technicianProfile.user:id,name,email,mobile',
                'items',
                'payments',
                'invoices:id,order_id,invoice_number,invoice_type,payment_status,grand_total,invoice_date,packed_date,shipped_date,delivered_date,courier_company,tracking_number',
                'shipment',
                'packingEvidence',
                'deliveryEvidence',
                'disputes',
            ])
            ->latest('id');

        if ($search !== '') {
            $baseQuery->where(function ($sub) use ($search) {
                $sub->where('order_number', 'like', "%{$search}%")
                    ->orWhere('contact_name', 'like', "%{$search}%")
                    ->orWhere('contact_mobile', 'like', "%{$search}%")
                    ->orWhereHas('technicianProfile', function ($tp) use ($search) {
                        $tp->where('workshop_name', 'like', "%{$search}%")
                            ->orWhere('city', 'like', "%{$search}%")
                            ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
                    });
            });
        }

        if ($tab === 'confirmed') {
            $baseQuery->whereIn('status', ['CONFIRMED', 'PAYMENT_PENDING', 'PACKING', 'READY_FOR_DISPATCH', 'PAYMENT_VERIFIED']);
        } elseif ($tab === 'shipped') {
            $baseQuery->whereIn('status', ['SHIPPED', 'DISPATCHED']);
        } elseif ($tab === 'delivered') {
            $baseQuery->where('status', 'DELIVERED')
                ->where(fn ($q) => $q->whereNull('payment_status')->orWhere('payment_status', '!=', 'SUCCESS'));
        } elseif ($tab === 'payment_pending') {
            $baseQuery->where('payment_status', 'PENDING')->whereNotIn('status', ['CANCELLED']);
        } elseif ($tab === 'paid') {
            $baseQuery->where('payment_status', 'SUCCESS');
        } elseif ($tab === 'completed') {
            $baseQuery->whereIn('status', ['DELIVERED', 'COMPLETED'])
                ->where('payment_status', 'SUCCESS');
        } elseif ($request->filled('status')) {
            $baseQuery->where('status', $request->query('status'));
        }

        $counts = [
            'all' => Order::query()->count(),
            'confirmed' => Order::query()->whereIn('status', ['CONFIRMED', 'PAYMENT_PENDING', 'PACKING', 'READY_FOR_DISPATCH', 'PAYMENT_VERIFIED'])->count(),
            'shipped' => Order::query()->whereIn('status', ['SHIPPED', 'DISPATCHED'])->count(),
            'delivered' => Order::query()->where('status', 'DELIVERED')->where(fn ($q) => $q->whereNull('payment_status')->orWhere('payment_status', '!=', 'SUCCESS'))->count(),
            'payment_pending' => Order::query()->where('payment_status', 'PENDING')->whereNotIn('status', ['CANCELLED'])->count(),
            'paid' => Order::query()->where('payment_status', 'SUCCESS')->count(),
            'completed' => Order::query()->whereIn('status', ['DELIVERED', 'COMPLETED'])->where('payment_status', 'SUCCESS')->count(),
        ];

        $paginator = $baseQuery->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Orders retrieved.',
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
                'counts' => $counts,
            ],
        ]);
    }

    public function showAdminOrder(Order $order): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Complete order details loaded.',
            'data' => $this->buildOrderDetailPayload($order, true),
        ]);
    }

    public function showTechnicianOrder(Request $request, Order $order): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        abort_unless($profile && $order->technician_profile_id === $profile->id, 403, 'You are not authorized to view this order.');

        return response()->json([
            'success' => true,
            'message' => 'Order details loaded.',
            'data' => $this->buildOrderDetailPayload($order, false),
        ]);
    }

    public function streamOrderPartImage(Request $request, Order $order, Part $part, string $imageId): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user->isSuperAdmin() || $order->technician_profile_id === $user->technicianProfile?->id, 403);
        abort_unless($order->items()->where('part_id', $part->id)->exists(), 403);

        $images = is_array($part->images) ? $part->images : [];
        $match = collect($images)->first(fn ($img) => is_array($img) && (string) ($img['id'] ?? '') === $imageId);
        abort_unless($match && ! empty($match['file_path']), 404);

        return $this->mediaService->stream(
            $match['file_path'],
            (string) ($match['original_name'] ?? 'part.jpg'),
            (string) ($match['mime_type'] ?? 'image/jpeg'),
            false,
        );
    }

    private function buildOrderDetailPayload(Order $order, bool $includeSuppliers): array
    {
        $relations = [
            'technicianProfile.user:id,name,email,mobile',
            'items.part:id,name,category_name,subcategory_name,part_number,images,primary_photo_path,vendor_id,part_source',
            'payments.verifications.verifier:id,name',
            'invoices',
            'shipment.dispatcher:id,name',
            'packingEvidence',
            'deliveryEvidence',
            'disputes.resolver:id,name',
            'partsRequest:id,request_number,equipment_name,category_name,subcategory_name,created_at',
            'quotation:id,quotation_number,revision_number,created_at,sent_at,responded_at',
        ];
        if ($includeSuppliers) {
            $relations[] = 'items.part.vendor:id,vendor_code,shop_name,mobile,city,state';
        }
        $order->load($relations);

        $suppliers = collect();
        if ($includeSuppliers) {
            $suppliers = $order->items
                ->map(fn ($item) => $item->part?->vendor)
                ->filter()
                ->unique('id')
                ->values()
                ->map(fn ($v) => [
                    'id' => $v->id,
                    'supplier_code' => $v->vendor_code,
                    'shop_name' => $v->shop_name,
                    'mobile' => $v->mobile,
                    'city' => $v->city,
                    'state' => $v->state,
                ]);
        }

        // Strict chronological timeline — ONLY events that actually occurred
        $timeline = collect();
        if ($order->partsRequest?->created_at) {
            $timeline->push(['stage' => 'Parts Request Submitted', 'detail' => $order->partsRequest->request_number, 'at' => $order->partsRequest->created_at->toIso8601String(), 'severity' => 'info']);
        }
        if ($order->quotation) {
            if ($order->quotation->sent_at) {
                $timeline->push(['stage' => 'Quotation Sent', 'detail' => "{$order->quotation->quotation_number} (Rev {$order->quotation->revision_number})", 'at' => $order->quotation->sent_at->toIso8601String(), 'severity' => 'info']);
            } elseif ($order->quotation->created_at) {
                $timeline->push(['stage' => 'Quotation Created', 'detail' => "{$order->quotation->quotation_number} (Rev {$order->quotation->revision_number})", 'at' => $order->quotation->created_at->toIso8601String(), 'severity' => 'info']);
            }
            if ($order->quotation->responded_at) {
                $timeline->push(['stage' => 'Quotation Accepted', 'detail' => $order->quotation->quotation_number, 'at' => $order->quotation->responded_at->toIso8601String(), 'severity' => 'success']);
            }
        }
        $timeline->push(['stage' => 'Order Confirmed', 'detail' => $order->order_number, 'at' => ($order->confirmed_at ?? $order->created_at)?->toIso8601String(), 'severity' => 'success']);

        foreach ($order->packingEvidence->where('evidence_type', 'PACKING_VIDEO') as $pe) {
            $timeline->push(['stage' => 'Packing Video Uploaded', 'detail' => $pe->original_name, 'at' => $pe->created_at?->toIso8601String(), 'severity' => 'info']);
        }
        if ($order->shipment) {
            $shipAt = $order->shipped_at ?? $order->dispatched_at ?? $order->shipment->created_at;
            $timeline->push(['stage' => 'Order Shipped', 'detail' => "{$order->shipment->courier_company} • {$order->shipment->tracking_number}", 'at' => $shipAt?->toIso8601String(), 'severity' => 'info']);
        }
        foreach ($order->deliveryEvidence->where('evidence_type', 'UNBOXING_VIDEO') as $de) {
            $timeline->push(['stage' => 'Delivery Video Uploaded', 'detail' => $de->original_name, 'at' => $de->created_at?->toIso8601String(), 'severity' => 'info']);
        }
        if ($order->delivered_at) {
            $timeline->push(['stage' => 'Delivery Confirmed', 'detail' => $order->technician_review ? mb_strimwidth($order->technician_review, 0, 80, '...') : 'Confirmed by technician', 'at' => $order->delivered_at->toIso8601String(), 'severity' => 'success']);
        }
        if ($order->payment_confirmed_at || $order->payment_status === 'SUCCESS') {
            $payAt = $order->payment_confirmed_at ?? $order->payment_verified_at;
            if ($payAt) {
                $timeline->push(['stage' => 'Payment Confirmed', 'detail' => 'Payment status: SUCCESS', 'at' => $payAt->toIso8601String(), 'severity' => 'success']);
            }
        }
        if ($order->completed_at) {
            $timeline->push(['stage' => 'Order Completed', 'detail' => 'Closed by Super Admin', 'at' => $order->completed_at->toIso8601String(), 'severity' => 'success']);
        }

        $payload = $order->toArray();
        $payload['suppliers'] = $suppliers->all();
        $payload['timeline'] = $timeline->filter(fn ($e) => ! empty($e['at']))->sortBy('at')->values()->all();

        // Hide internal vendor linkage from Technicians
        if (! $includeSuppliers && isset($payload['items'])) {
            foreach ($payload['items'] as &$item) {
                if (isset($item['part']) && is_array($item['part'])) {
                    unset($item['part']['vendor_id'], $item['part']['vendor']);
                }
            }
        }

        return $payload;
    }

    public function technicianOrders(Request $request): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        $tab = strtolower(trim((string) $request->query('tab', 'all')));

        $query = Order::query()
            ->with([
                'items.part:id,name,category_name,subcategory_name,part_number',
                'payments',
                'invoices:id,order_id,invoice_number,invoice_type,payment_status,grand_total,invoice_date,packed_date,shipped_date,delivered_date,courier_company,tracking_number',
                'shipment',
                'packingEvidence',
                'deliveryEvidence',
                'disputes',
            ])
            ->where('technician_profile_id', $profile->id)
            ->latest('id');

        if ($tab === 'confirmed') {
            $query->whereIn('status', ['CONFIRMED', 'PAYMENT_PENDING', 'PACKING', 'READY_FOR_DISPATCH', 'PAYMENT_VERIFIED']);
        } elseif ($tab === 'shipped') {
            $query->whereIn('status', ['SHIPPED', 'DISPATCHED']);
        } elseif ($tab === 'delivered') {
            $query->where('status', 'DELIVERED')
                ->where(fn ($q) => $q->whereNull('payment_status')->orWhere('payment_status', '!=', 'SUCCESS'));
        } elseif ($tab === 'completed') {
            $query->whereIn('status', ['DELIVERED', 'COMPLETED'])
                ->where('payment_status', 'SUCCESS');
        }

        $base = Order::query()->where('technician_profile_id', $profile->id);
        $counts = [
            'all' => (clone $base)->count(),
            'confirmed' => (clone $base)->whereIn('status', ['CONFIRMED', 'PAYMENT_PENDING', 'PACKING', 'READY_FOR_DISPATCH', 'PAYMENT_VERIFIED'])->count(),
            'shipped' => (clone $base)->whereIn('status', ['SHIPPED', 'DISPATCHED'])->count(),
            'delivered' => (clone $base)->where('status', 'DELIVERED')->where(fn ($q) => $q->whereNull('payment_status')->orWhere('payment_status', '!=', 'SUCCESS'))->count(),
            'completed' => (clone $base)->whereIn('status', ['DELIVERED', 'COMPLETED'])->where('payment_status', 'SUCCESS')->count(),
        ];

        $rows = $query->get();

        return response()->json([
            'success' => true,
            'message' => 'Your orders retrieved.',
            'data' => $rows,
            'meta' => ['counts' => $counts],
        ]);
    }

    /**
     * Super Admin confirms payment inside Order Details (PENDING -> SUCCESS).
     * Never allowed for Technicians. Updates the SAME single consolidated invoice!
     */
    public function confirmPayment(Request $request, Order $order): JsonResponse
    {
        if (($order->payment_status ?? 'PENDING') === 'SUCCESS') {
            return response()->json([
                'success' => false,
                'message' => 'Payment has already been confirmed as SUCCESS for this order.',
            ], 422);
        }

        $result = DB::transaction(function () use ($order, $request) {
            $locked = Order::query()->with('technicianProfile.user')->whereKey($order->id)->lockForUpdate()->firstOrFail();
            $autoComplete = in_array($locked->status, ['DELIVERED', 'COMPLETED'], true);
            $locked->forceFill([
                'payment_status' => 'SUCCESS',
                'payment_confirmed_at' => now(),
                'payment_verified_at' => $locked->payment_verified_at ?? now(),
                'payment_confirmed_by' => $request->user()->id,
                'status' => $autoComplete ? 'COMPLETED' : $locked->status,
                'completed_at' => $autoComplete ? ($locked->completed_at ?? now()) : $locked->completed_at,
                'completed_by' => $autoComplete ? ($locked->completed_by ?? $request->user()->id) : $locked->completed_by,
            ])->save();

            $fresh = $locked->fresh(['shipment']);
            $finalized = $this->invoiceService->finalizePaidInvoiceIfReady($fresh, $request->user());
            $invoice = $finalized['invoice'] ?? $this->invoiceService->syncOrderInvoiceIfExists($fresh);
            $techUserId = $locked->technicianProfile?->user_id;

            AuditLogger::log('ORDER_PAYMENT_CONFIRMED', 'orders', "Payment confirmed SUCCESS for order {$locked->order_number}." . ($autoComplete ? ' Order auto-completed.' : ''), $request->user(), Order::class, $locked->id, null, $request);
            if ($techUserId) {
                if ($autoComplete && $invoice) {
                    NotificationService::notifyUser($techUserId, 'ORDER_COMPLETED', 'Payment Confirmed & Order Completed', "Order {$locked->order_number} is delivered and paid (SUCCESS). Status is now COMPLETED and final invoice {$invoice->invoice_number} is ready.", 'success', "/technician/orders/{$locked->id}", sendEmail: false);
                    $this->chatService->postPrivateOrderMessage(
                        $request->user(),
                        $techUserId,
                        "Your Order Has Been Delivered\n{$locked->order_number}\nYou paid for this order successfully. [[INVOICE:{$invoice->id}]]",
                    );
                } else {
                    NotificationService::notifyUser($techUserId, 'PAYMENT_VERIFIED', 'Payment Confirmed', "Payment for order {$locked->order_number} has been confirmed as SUCCESS. Awaiting delivery confirmation.", 'success', "/technician/orders/{$locked->id}", sendEmail: false);
                    $this->chatService->postPrivateOrderMessage(
                        $request->user(),
                        $techUserId,
                        "Payment confirmed as SUCCESS for order {$locked->order_number}. Your order is awaiting delivery confirmation.",
                    );
                }
            }

            return ['order' => $locked->fresh(), 'invoice' => $invoice];
        });

        return response()->json([
            'success' => true,
            'message' => 'Payment confirmed as SUCCESS and invoice updated.',
            'data' => $result,
        ]);
    }

    /**
     * Super Admin closes/completes an order ONLY when status=DELIVERED AND payment_status=SUCCESS.
     */
    public function completeOrder(Request $request, Order $order): JsonResponse
    {
        if ($order->status === 'COMPLETED') {
            return response()->json(['success' => false, 'message' => 'Order is already COMPLETED.'], 422);
        }

        if ($order->status !== 'DELIVERED') {
            return response()->json([
                'success' => false,
                'message' => 'Order can only be completed after the Technician confirms delivery (DELIVERED).',
            ], 422);
        }

        if (($order->payment_status ?? 'PENDING') !== 'SUCCESS') {
            return response()->json([
                'success' => false,
                'message' => 'Order can only be completed after Super Admin confirms payment (SUCCESS).',
            ], 422);
        }

        $result = DB::transaction(function () use ($order, $request) {
            $locked = Order::query()->with('technicianProfile.user')->whereKey($order->id)->lockForUpdate()->firstOrFail();
            $locked->forceFill([
                'status' => 'COMPLETED',
                'completed_at' => now(),
                'completed_by' => $request->user()->id,
            ])->save();

            $finalized = $this->invoiceService->finalizePaidInvoiceIfReady($locked->fresh(['shipment']), $request->user());
            $invoice = $finalized['invoice'];
            $techUserId = $locked->technicianProfile?->user_id;

            AuditLogger::log('ORDER_COMPLETED', 'orders', "Order {$locked->order_number} closed/completed by Super Admin.", $request->user(), Order::class, $locked->id, null, $request);
            if ($techUserId) {
                NotificationService::notifyUser(
                    $techUserId,
                    'ORDER_COMPLETED',
                    'Order Completed',
                    "Order {$locked->order_number} has been closed and marked COMPLETED.",
                    'success',
                    "/technician/orders/{$locked->id}",
                    sendEmail: false,
                );
                $invTag = $invoice ? " [[INVOICE:{$invoice->id}]]" : '';
                $this->chatService->postPrivateOrderMessage(
                    $request->user(),
                    $techUserId,
                    "Order {$locked->order_number} is now COMPLETED and closed. Your invoice is ready.{$invTag}",
                );
            }

            return ['order' => $locked->fresh(), 'invoice' => $invoice?->fresh()];
        });

        return response()->json([
            'success' => true,
            'message' => 'Order marked as COMPLETED and closed.',
            'data' => $result,
        ]);
    }

    /**
     * Safely retry sending the existing completed order invoice PDF without creating a duplicate invoice.
     */
    public function retryInvoiceEmail(Request $request, Order $order): JsonResponse
    {
        if ($order->status !== 'COMPLETED' || ($order->payment_status ?? 'PENDING') !== 'SUCCESS') {
            return response()->json([
                'success' => false,
                'message' => 'Invoice email can only be sent after order is COMPLETED and payment is SUCCESS.',
            ], 422);
        }

        $order->load(['technicianProfile.user', 'invoices']);
        $invoice = $order->invoices->first();
        if (! $invoice) {
            return response()->json(['success' => false, 'message' => 'No invoice found for this order.'], 404);
        }

        if ($invoice->email_delivery_status === 'SENT') {
            return response()->json([
                'success' => true,
                'message' => 'Invoice email has already been sent.',
                'data' => ['invoice' => $invoice],
            ]);
        }

        $techUser = $order->technicianProfile?->user;
        if (! $techUser || empty($techUser->email)) {
            return response()->json(['success' => false, 'message' => 'Technician email address is missing.'], 422);
        }

        if (! $invoice->pdf_path || ! Storage::disk(PrivateMediaService::DISK)->exists($invoice->pdf_path)) {
            $this->invoiceService->renderAndStorePdf($invoice);
            $invoice->refresh();
        }

        $pdfBinary = Storage::disk(PrivateMediaService::DISK)->get($invoice->pdf_path);
        $frontendBase = rtrim((string) config('partsphere.frontend_url', 'http://localhost:5173'), '/');

        $emailResult = NotificationService::sendBrandedEmailSafely(
            toEmail: $techUser->email,
            recipientName: $techUser->name,
            eventTitle: "Order {$order->order_number} Completed",
            eventMessage: "Your order {$order->order_number} has been completed and closed. Please find your invoice attached as a PDF.",
            eventType: 'ORDER_COMPLETED',
            severity: 'success',
            ctaUrl: "{$frontendBase}/technician/orders/{$order->id}",
            ctaLabel: 'View Order Details',
            details: array_filter([
                'Order Number' => $order->order_number,
                'Invoice Number' => $invoice->invoice_number,
                'Tax Type' => $invoice->gst_applicable ? 'GST Tax Invoice' : 'Non-GST Invoice',
                'Total Amount' => 'Rs. '.number_format((float) $order->grand_total, 2),
            ]),
            exactSubject: "VRepair – Order {$order->order_number} Completed & Invoice",
            pdfBinary: $pdfBinary,
            pdfFilename: "{$invoice->invoice_number}.pdf",
        );

        $invoice->forceFill([
            'email_delivery_status' => $emailResult['status'],
            'email_sent_at' => in_array($emailResult['status'], ['SENT', 'LOGGED'], true) ? now() : null,
            'email_error' => $emailResult['error'],
        ])->save();

        $ok = in_array($emailResult['status'], ['SENT', 'LOGGED'], true);

        return response()->json([
            'success' => $ok,
            'message' => $ok ? 'Invoice email dispatched.' : 'Invoice email delivery failed. Check SMTP settings.',
            'data' => ['invoice' => $invoice->fresh(), 'email_result' => $emailResult],
        ], $ok ? 200 : 502);
    }

    // --- Offline Payment Methods ---
    public function paymentMethods(): JsonResponse
    {
        $settings = Setting::query()
            ->whereIn('key', ['payment_upi_enabled', 'payment_bank_transfer_enabled', 'payment_cash_enabled'])
            ->pluck('value', 'key');

        $isTrue = fn ($val) => in_array(strtolower((string) $val), ['true', '1', 'yes'], true);

        return response()->json([
            'success' => true,
            'message' => 'Enabled offline payment methods retrieved.',
            'data' => [
                'UPI' => $isTrue($settings['payment_upi_enabled'] ?? 'true'),
                'BANK_TRANSFER' => $isTrue($settings['payment_bank_transfer_enabled'] ?? 'true'),
                'CASH' => $isTrue($settings['payment_cash_enabled'] ?? 'false'),
            ],
        ]);
    }

    // --- Technician submits offline payment (NEVER auto-marks payment verified!) ---
    public function submitPayment(Request $request, Order $order): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        abort_unless($order->technician_profile_id === $profile->id, 403);

        if (in_array($order->status, ['PAYMENT_VERIFIED', 'PACKING', 'READY_FOR_DISPATCH', 'DISPATCHED', 'DELIVERED', 'COMPLETED', 'CANCELLED'], true)) {
            return response()->json(['success' => false, 'message' => "Payment cannot be submitted while order is {$order->status}."], 422);
        }

        $v = $request->validate([
            'payment_method' => ['required', 'string', 'in:UPI,BANK_TRANSFER,CASH'],
            'transaction_reference' => ['required', 'string', 'min:4', 'max:120'],
            'payment_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'technician_notes' => ['nullable', 'string', 'max:1000'],
            'screenshot' => ['nullable', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp,pdf'],
        ]);

        // Check configurable method toggle
        $toggleKey = match ($v['payment_method']) {
            'UPI' => 'payment_upi_enabled',
            'BANK_TRANSFER' => 'payment_bank_transfer_enabled',
            'CASH' => 'payment_cash_enabled',
        };
        $enabled = in_array(strtolower((string) Setting::query()->where('key', $toggleKey)->value('value')), ['true', '1', 'yes'], true);
        if (! $enabled) {
            return response()->json(['success' => false, 'message' => "{$v['payment_method']} offline payment method is currently disabled by Super Admin."], 422);
        }

        // Prevent duplicate transaction references
        $dup = Payment::query()
            ->where('payment_method', $v['payment_method'])
            ->where('transaction_reference', trim($v['transaction_reference']))
            ->exists();
        if ($dup) {
            return response()->json(['success' => false, 'message' => 'This transaction reference has already been submitted.'], 409);
        }

        $screenshotPath = null;
        if ($request->hasFile('screenshot')) {
            try {
                $screenshotPath = $this->mediaService->store($request->file('screenshot'), "payments/{$order->id}", 'doc')['file_path'];
            } catch (InvalidArgumentException $e) {
                return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
            }
        }

        $payment = DB::transaction(function () use ($v, $order, $profile, $screenshotPath, $request) {
            $payment = Payment::query()->create([
                'order_id' => $order->id,
                'technician_profile_id' => $profile->id,
                'payment_method' => $v['payment_method'],
                'transaction_reference' => trim($v['transaction_reference']),
                'payment_date' => $v['payment_date'],
                'amount' => $v['amount'],
                'screenshot_path' => $screenshotPath,
                'status' => 'SUBMITTED', // NEVER VERIFIED automatically!
                'technician_notes' => $v['technician_notes'] ?? null,
            ]);

            $order->forceFill(['status' => 'PAYMENT_VERIFICATION'])->save();

            AuditLogger::log('PAYMENT_SUBMITTED', 'payments', "Offline payment {$v['transaction_reference']} submitted for order {$order->order_number}. Awaiting manual verification.", $request->user(), Payment::class, $payment->id, null, $request);
            NotificationService::notifySuperAdmins('PAYMENT_SUBMITTED', 'Payment Verification Required', "{$profile->workshop_name} submitted {$v['payment_method']} ref {$v['transaction_reference']} (Rs. {$v['amount']}).", 'warning', '/admin/payments');

            return $payment;
        });

        return response()->json([
            'success' => true,
            'message' => 'Offline payment details submitted. Payment will be marked VERIFIED only after independent Super Admin verification.',
            'data' => $payment,
        ], 201);
    }

    public function adminPayments(Request $request): JsonResponse
    {
        $q = Payment::query()
            ->with(['order:id,order_number,grand_total,status', 'technicianProfile:id,workshop_name,city', 'verifications.verifier:id,name'])
            ->latest('id');
        if ($request->filled('status')) {
            $q->where('status', $request->query('status'));
        }

        return response()->json(['success' => true, 'message' => 'Payments retrieved.', 'data' => $q->get()]);
    }

    public function verifyPayment(Request $request, Payment $payment): JsonResponse
    {
        $v = $request->validate([
            'decision' => ['required', 'string', 'in:VERIFIED,REJECTED'],
            'bank_statement_reference' => ['nullable', 'string', 'max:200', 'required_if:decision,VERIFIED'],
            'notes' => ['nullable', 'string', 'max:1500', 'required_if:decision,REJECTED'],
        ]);

        try {
            $result = DB::transaction(function () use ($v, $payment, $request) {
                $locked = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();

                // Prevent duplicate payment verification!
                if ($locked->status === 'VERIFIED') {
                    throw new InvalidArgumentException('This payment has already been verified.');
                }

                $from = $locked->status;
                $to = $v['decision'];
                $order = Order::query()->whereKey($locked->order_id)->lockForUpdate()->firstOrFail();

                if ($to === 'VERIFIED' && (float) $locked->amount < (float) $order->grand_total) {
                    throw new InvalidArgumentException("Submitted amount (Rs. {$locked->amount}) is less than order grand total (Rs. {$order->grand_total}).");
                }

                $locked->forceFill([
                    'status' => $to,
                    'admin_remarks' => $v['notes'] ?? null,
                    'verified_at' => $to === 'VERIFIED' ? now() : null,
                    'verified_by' => $request->user()->id,
                ])->save();

                PaymentVerification::query()->create([
                    'payment_id' => $locked->id,
                    'from_status' => $from,
                    'to_status' => $to,
                    'bank_statement_reference' => $v['bank_statement_reference'] ?? null,
                    'notes' => $v['notes'] ?? null,
                    'verified_by' => $request->user()->id,
                ]);

                $finalInvoice = null;
                if ($to === 'VERIFIED') {
                    $order->forceFill([
                        'status' => 'PAYMENT_VERIFIED',
                        'payment_verified_at' => now(),
                    ])->save();
                    $finalInvoice = $this->invoiceService->generate($order, 'FINAL', $request->user());
                    NotificationService::notifyUser($order->technicianProfile->user_id, 'PAYMENT_VERIFIED', 'Payment Verified & Final Invoice Ready', "Payment for order {$order->order_number} verified. Final Invoice {$finalInvoice->invoice_number} issued.", 'success', '/technician/orders');
                    AuditLogger::log('PAYMENT_VERIFIED', 'payments', "Verified payment #{$locked->id} for {$order->order_number}. Final Invoice {$finalInvoice->invoice_number} generated.", $request->user(), Payment::class, $locked->id, null, $request);
                } else {
                    $order->forceFill(['status' => 'PAYMENT_PENDING'])->save();
                    NotificationService::notifyUser($order->technicianProfile->user_id, 'PAYMENT_REJECTED', 'Payment Verification Failed', "Payment ref {$locked->transaction_reference} rejected. Reason: ".($v['notes'] ?? 'Mismatch'), 'danger', '/technician/orders');
                    AuditLogger::log('PAYMENT_REJECTED', 'payments', "Rejected payment #{$locked->id} for {$order->order_number}.", $request->user(), Payment::class, $locked->id, ['reason' => $v['notes'] ?? null], $request);
                }

                return ['payment' => $locked->fresh(), 'order' => $order->fresh(), 'final_invoice' => $finalInvoice];
            });
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => "Payment marked as {$v['decision']}.", 'data' => $result]);
    }

    public function streamPaymentScreenshot(Request $request, Payment $payment): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user->isSuperAdmin() || $payment->technician_profile_id === $user->technicianProfile?->id, 403);
        abort_unless($payment->screenshot_path, 404);
        $ext = strtolower(pathinfo($payment->screenshot_path, PATHINFO_EXTENSION) ?: 'jpg');
        $mime = match ($ext) {
            'pdf' => 'application/pdf',
            'png' => 'image/png',
            'webp' => 'image/webp',
            default => 'image/jpeg',
        };

        return $this->mediaService->stream($payment->screenshot_path, basename($payment->screenshot_path), $mime);
    }

    // --- Invoices ---
    public function adminInvoices(Request $request): JsonResponse
    {
        $q = Invoice::query()->with(['order:id,order_number,status', 'technicianProfile:id,workshop_name,city'])->latest('id');
        if ($request->filled('invoice_type')) {
            $q->where('invoice_type', $request->query('invoice_type'));
        }

        return response()->json(['success' => true, 'message' => 'Invoices retrieved.', 'data' => $q->get()]);
    }

    public function technicianInvoices(Request $request): JsonResponse
    {
        $rows = Invoice::query()
            ->with('order:id,order_number,status')
            ->where('technician_profile_id', $request->user()->technicianProfile->id)
            ->latest('id')
            ->get();

        return response()->json(['success' => true, 'message' => 'Your invoices retrieved.', 'data' => $rows]);
    }

    public function downloadInvoicePdf(Request $request, Invoice $invoice): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user->isSuperAdmin() || $invoice->technician_profile_id === $user->technicianProfile?->id, 403);

        if (! $invoice->pdf_path || ! Storage::disk(PrivateMediaService::DISK)->exists($invoice->pdf_path)) {
            $this->invoiceService->renderAndStorePdf($invoice);
            $invoice->refresh();
        }

        $invoice->loadMissing('order:id,order_number');
        $rawOrderNo = trim((string) ($invoice->order?->order_number ?? ''));
        $baseName = $rawOrderNo !== '' ? $rawOrderNo : (string) $invoice->invoice_number;
        $safeBase = preg_replace('/[^A-Za-z0-9._-]+/', '-', $baseName) ?: 'VRepair-Invoice';

        return $this->mediaService->stream($invoice->pdf_path, "{$safeBase}.pdf", 'application/pdf', $request->boolean('download', true));
    }
}
