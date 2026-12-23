<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentVerification;
use App\Models\Setting;
use App\Services\AuditLogger;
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
    ) {}

    // --- Orders ---
    public function adminOrders(Request $request): JsonResponse
    {
        $q = Order::query()
            ->with(['technicianProfile:id,workshop_name,city,state', 'items', 'payments', 'invoices:id,order_id,invoice_number,invoice_type,payment_status,grand_total,invoice_date', 'shipment', 'packingEvidence', 'deliveryEvidence', 'disputes'])
            ->latest('id');
        if ($request->filled('status')) {
            $q->where('status', $request->query('status'));
        }

        return response()->json(['success' => true, 'message' => 'Orders retrieved.', 'data' => $q->get()]);
    }

    public function technicianOrders(Request $request): JsonResponse
    {
        $profile = $request->user()->technicianProfile;
        $rows = Order::query()
            ->with(['items', 'payments', 'invoices:id,order_id,invoice_number,invoice_type,payment_status,grand_total,invoice_date', 'shipment', 'deliveryEvidence', 'disputes'])
            ->where('technician_profile_id', $profile->id)
            ->latest('id')
            ->get();

        return response()->json(['success' => true, 'message' => 'Your orders retrieved.', 'data' => $rows]);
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

        return $this->mediaService->stream($invoice->pdf_path, "{$invoice->invoice_number}.pdf", 'application/pdf', $request->boolean('download', true));
    }
}
