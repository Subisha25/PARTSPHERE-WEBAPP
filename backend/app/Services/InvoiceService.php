<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Order;
use App\Models\Setting;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class InvoiceService
{
    /**
     * Generate EXACTLY ONE consolidated invoice per confirmed order.
     * Subsequent packing, shipping, delivery, and payment confirmation events update this SAME invoice.
     */
    public function generateSingleOrderInvoice(Order $order, ?User $actor = null): Invoice
    {
        $existing = Invoice::query()
            ->where('order_id', $order->id)
            ->latest('id')
            ->first();

        if ($existing) {
            return $this->syncFromOrder($existing, $order);
        }

        return $this->generate($order, 'ORDER', $actor);
    }

    public function generate(Order $order, string $type, ?User $actor = null): Invoice
    {
        $existing = Invoice::query()
            ->where('order_id', $order->id)
            ->when($type !== 'ORDER', fn ($q) => $q->where('invoice_type', $type))
            ->first();

        if ($existing) {
            return $this->syncFromOrder($existing, $order);
        }

        $order->loadMissing(['items.part', 'technicianProfile.user', 'shipment']);

        $prefix = 'PS-INV-';
        if ($type === 'PROFORMA') {
            $prefix = (string) (Setting::query()->where('key', 'proforma_invoice_prefix')->value('value') ?: 'PS-PI-');
        } elseif ($type === 'FINAL') {
            $prefix = (string) (Setting::query()->where('key', 'final_invoice_prefix')->value('value') ?: 'PS-INV-');
        }

        $sequence = str_pad((string) (Invoice::query()->count() + 1), 5, '0', STR_PAD_LEFT);
        $invoiceNumber = $prefix.now()->format('Ymd').'-'.$sequence.'-'.strtoupper(Str::random(3));

        $settings = Setting::query()
            ->whereIn('key', ['company_name', 'company_tagline', 'company_gstin', 'company_address'])
            ->pluck('value', 'key');

        $companySnapshot = [
            'name' => $settings['company_name'] ?? 'VRepair',
            'tagline' => $settings['company_tagline'] ?? 'Verified Parts. Trusted Repairs.',
            'gstin' => $settings['company_gstin'] ?? '',
            'address' => $settings['company_address'] ?? '',
        ];

        $profile = $order->technicianProfile;
        $buyerSnapshot = [
            'name' => $order->contact_name,
            'workshop_name' => $profile?->workshop_name ?? '',
            'mobile' => $order->contact_mobile,
            'email' => $profile?->user?->email ?? '',
            'address' => $order->delivery_address,
            'city' => $profile?->city ?? '',
            'state' => $profile?->state ?? '',
            'pincode' => $profile?->pincode ?? '',
            'gstin' => $profile?->gstin ?? '',
        ];

        $paymentStatus = ($order->payment_status ?? 'PENDING') === 'SUCCESS' ? 'SUCCESS' : 'PENDING';

        $gstApplicable = (bool) ($order->gst_applicable ?? ((float) $order->gst_total > 0));
        $buyerGstinRaw = trim((string) ($order->gstin ?: ($profile?->gstin ?? '')));
        $invoiceGstin = $buyerGstinRaw !== '' ? strtoupper($buyerGstinRaw) : null;

        $invoice = Invoice::query()->create([
            'invoice_number' => $invoiceNumber,
            'invoice_type' => $type,
            'order_id' => $order->id,
            'technician_profile_id' => $order->technician_profile_id,
            'invoice_date' => now()->toDateString(),
            'company_snapshot' => $companySnapshot,
            'buyer_snapshot' => $buyerSnapshot,
            'subtotal' => $order->subtotal,
            'gst_applicable' => $gstApplicable,
            'gstin' => $invoiceGstin,
            'gst_total' => $gstApplicable ? $order->gst_total : 0,
            'courier_charges' => $order->courier_charges,
            'discount_amount' => $order->discount_amount,
            'grand_total' => $order->grand_total,
            'payment_status' => $type === 'FINAL' ? 'SUCCESS' : $paymentStatus,
            'packed_date' => $order->packed_at?->toDateString(),
            'shipped_date' => $order->shipment?->dispatch_date
                ? \Carbon\Carbon::parse($order->shipment->dispatch_date)->toDateString()
                : ($order->shipped_at ?? $order->dispatched_at)?->toDateString(),
            'delivered_date' => $order->delivered_at?->toDateString(),
            'courier_company' => $order->shipment?->courier_company,
            'tracking_number' => $order->shipment?->tracking_number,
            'is_locked' => $paymentStatus === 'SUCCESS',
            'email_delivery_status' => 'PENDING',
            'generated_by' => $actor?->id,
        ]);

        foreach ($order->items as $item) {
            InvoiceItem::query()->create([
                'invoice_id' => $invoice->id,
                'description' => trim($item->part_name.($item->brand ? " ({$item->brand})" : '')),
                'part_number' => $item->part_number,
                'hsn_code' => $item->part?->hsn_code,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
                'gst_rate' => $gstApplicable ? $item->gst_rate : 0,
                'gst_amount' => $gstApplicable ? $item->gst_amount : 0,
                'line_total' => $gstApplicable ? $item->line_total : round(((int) $item->quantity) * ((float) $item->unit_price), 2),
            ]);
        }

        $invoice->load(['items', 'order']);
        $this->renderAndStorePdf($invoice);

        return $invoice->fresh('items');
    }

    /**
     * Update the existing single invoice with latest packing, shipping, delivery, courier, and payment fields.
     */
    public function syncFromOrder(Invoice $invoice, Order $order): Invoice
    {
        $order->loadMissing(['shipment', 'items.part']);
        $paymentStatus = ($order->payment_status ?? 'PENDING') === 'SUCCESS' ? 'SUCCESS' : 'PENDING';

        $shippedDate = $order->shipment?->dispatch_date
            ? \Carbon\Carbon::parse($order->shipment->dispatch_date)->toDateString()
            : (($order->shipped_at ?? $order->dispatched_at)?->toDateString() ?? $invoice->shipped_date);

        $invoice->forceFill([
            'payment_status' => $paymentStatus,
            'packed_date' => $order->packed_at?->toDateString() ?? $invoice->packed_date,
            'shipped_date' => $shippedDate,
            'delivered_date' => $order->delivered_at?->toDateString() ?? $invoice->delivered_date,
            'courier_company' => $order->shipment?->courier_company ?? $invoice->courier_company,
            'tracking_number' => $order->shipment?->tracking_number ?? $invoice->tracking_number,
            'is_locked' => $paymentStatus === 'SUCCESS' && $order->status === 'COMPLETED',
        ])->save();

        $this->renderAndStorePdf($invoice->fresh(['items', 'order']));

        return $invoice->fresh('items');
    }

    public function syncOrderInvoiceIfExists(Order $order): ?Invoice
    {
        $invoice = Invoice::query()->where('order_id', $order->id)->latest('id')->first();
        if (! $invoice) {
            return null;
        }

        return $this->syncFromOrder($invoice, $order);
    }

    /**
     * Atomically finalize the SINGLE paid invoice ONLY when BOTH:
     *   - payment_status === 'SUCCESS'
     *   - status is 'DELIVERED' or 'COMPLETED'
     * Safe to call from confirmPayment, confirmDelivery, and completeOrder (idempotent — never creates duplicates or resends sent emails).
     *
     * @return array{invoice: ?Invoice, finalized_now: bool}
     */
    public function finalizePaidInvoiceIfReady(Order $order, ?User $actor = null): array
    {
        $freshOrder = Order::query()->with(['technicianProfile.user', 'shipment'])->find($order->id);
        if (! $freshOrder) {
            return ['invoice' => null, 'finalized_now' => false];
        }

        $isPaid = strtoupper((string) ($freshOrder->payment_status ?? 'PENDING')) === 'SUCCESS';
        $isDelivered = in_array(strtoupper((string) $freshOrder->status), ['DELIVERED', 'COMPLETED'], true);

        if (! $isPaid || ! $isDelivered) {
            return ['invoice' => null, 'finalized_now' => false];
        }

        // Keep order status strictly in the COMPLETED bucket once both DELIVERED and PAID (SUCCESS)
        if (strtoupper((string) $freshOrder->status) !== 'COMPLETED') {
            $freshOrder->forceFill([
                'status' => 'COMPLETED',
                'completed_at' => $freshOrder->completed_at ?? now(),
                'completed_by' => $freshOrder->completed_by ?? $actor?->id,
            ])->save();
        }

        $invoice = Invoice::query()->where('order_id', $freshOrder->id)->latest('id')->lockForUpdate()->first();
        if (! $invoice) {
            $invoice = $this->generate($freshOrder, 'ORDER', $actor);
        }

        $alreadyLocked = (bool) $invoice->is_locked && $invoice->payment_status === 'SUCCESS';
        $invoice = $this->syncFromOrder($invoice, $freshOrder);
        if (! $invoice->is_locked) {
            $invoice->forceFill(['is_locked' => true, 'payment_status' => 'SUCCESS'])->save();
        }

        // Send invoice PDF email at most once (never duplicate on repeated payment/delivery calls)
        if ($invoice->email_delivery_status !== 'SENT') {
            $techUser = $freshOrder->technicianProfile?->user;
            if ($techUser && ! empty($techUser->email)) {
                if (! $invoice->pdf_path || ! Storage::disk(PrivateMediaService::DISK)->exists($invoice->pdf_path)) {
                    $this->renderAndStorePdf($invoice);
                    $invoice->refresh();
                }
                $pdfBinary = Storage::disk(PrivateMediaService::DISK)->exists($invoice->pdf_path)
                    ? Storage::disk(PrivateMediaService::DISK)->get($invoice->pdf_path)
                    : null;
                $frontendBase = rtrim((string) config('partsphere.frontend_url', 'http://localhost:5173'), '/');

                $emailResult = NotificationService::sendBrandedEmailSafely(
                    toEmail: $techUser->email,
                    recipientName: $techUser->name,
                    eventTitle: "Order {$freshOrder->order_number} Paid & Delivered",
                    eventMessage: "You paid for this order successfully and delivery is confirmed. Your final invoice PDF is attached.",
                    eventType: 'ORDER_COMPLETED',
                    severity: 'success',
                    ctaUrl: "{$frontendBase}/technician/orders/{$freshOrder->id}",
                    ctaLabel: 'View Order Details',
                    details: array_filter([
                        'Order Number' => $freshOrder->order_number,
                        'Invoice Number' => $invoice->invoice_number,
                        'Tax Type' => $invoice->gst_applicable ? 'GST Tax Invoice' : 'Non-GST Invoice',
                        'Total Amount' => 'Rs. '.number_format((float) $freshOrder->grand_total, 2),
                        'Payment Status' => 'SUCCESS',
                    ]),
                    exactSubject: "VRepair – Order {$freshOrder->order_number} Final Invoice",
                    pdfBinary: $pdfBinary,
                    pdfFilename: "{$invoice->invoice_number}.pdf",
                );

                $invoice->forceFill([
                    'email_delivery_status' => $emailResult['status'],
                    'email_sent_at' => in_array($emailResult['status'], ['SENT', 'LOGGED'], true) ? now() : null,
                    'email_error' => $emailResult['error'],
                ])->save();
            }
        }

        return ['invoice' => $invoice->fresh('items'), 'finalized_now' => ! $alreadyLocked];
    }

    public function renderAndStorePdf(Invoice $invoice): string
    {
        $invoice->loadMissing(['items', 'order.items.part', 'order.quotation.items', 'order.shipment']);

        // Embed uploaded quotation part images safely as base64 thumbnails for DomPDF
        $itemImages = [];
        $qItems = $invoice->order?->quotation?->items ?? collect();
        foreach ($invoice->items as $idx => $invItem) {
            $qi = $qItems->get($idx);
            $firstPhoto = collect($qi?->actual_part_photos ?? [])->first();
            if ($firstPhoto && ! empty($firstPhoto['file_path']) && Storage::disk(PrivateMediaService::DISK)->exists($firstPhoto['file_path'])) {
                $mime = $firstPhoto['mime_type'] ?? 'image/jpeg';
                $raw = Storage::disk(PrivateMediaService::DISK)->get($firstPhoto['file_path']);
                if ($raw && strlen($raw) < 2_500_000) {
                    $itemImages[$idx] = 'data:'.$mime.';base64,'.base64_encode($raw);
                }
            }
        }

        $isPaid = in_array(strtoupper((string) $invoice->payment_status), ['SUCCESS', 'PAID'], true);
        $gstApplicable = (bool) ($invoice->gst_applicable ?? ((float) $invoice->gst_total > 0));
        $pdf = Pdf::loadView('pdf.invoice', [
            'invoice' => $invoice,
            'isFinal' => $isPaid,
            'gstApplicable' => $gstApplicable,
            'itemImages' => $itemImages,
        ])->setPaper('a4', 'portrait');

        $folder = in_array($invoice->invoice_type, ['PROFORMA', 'FINAL', 'ORDER'], true) ? $invoice->invoice_type : 'ORDER';
        $path = "invoices/{$folder}/{$invoice->invoice_number}.pdf";
        Storage::disk(PrivateMediaService::DISK)->put($path, $pdf->output());
        $invoice->forceFill(['pdf_path' => $path])->save();

        return $path;
    }
}
