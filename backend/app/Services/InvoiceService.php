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
            'name' => $settings['company_name'] ?? 'PARTSPHERE',
            'tagline' => $settings['company_tagline'] ?? 'Verified Parts. Trusted Supply.',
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

        $invoice = Invoice::query()->create([
            'invoice_number' => $invoiceNumber,
            'invoice_type' => $type,
            'order_id' => $order->id,
            'technician_profile_id' => $order->technician_profile_id,
            'invoice_date' => now()->toDateString(),
            'company_snapshot' => $companySnapshot,
            'buyer_snapshot' => $buyerSnapshot,
            'subtotal' => $order->subtotal,
            'gst_total' => $order->gst_total,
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
                'gst_rate' => $item->gst_rate,
                'gst_amount' => $item->gst_amount,
                'line_total' => $item->line_total,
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

    public function renderAndStorePdf(Invoice $invoice): string
    {
        $invoice->loadMissing(['items', 'order.items.part', 'order.shipment']);

        $isPaid = in_array(strtoupper((string) $invoice->payment_status), ['SUCCESS', 'PAID'], true);
        $pdf = Pdf::loadView('pdf.invoice', [
            'invoice' => $invoice,
            'isFinal' => $isPaid,
        ])->setPaper('a4', 'portrait');

        $folder = in_array($invoice->invoice_type, ['PROFORMA', 'FINAL', 'ORDER'], true) ? $invoice->invoice_type : 'ORDER';
        $path = "invoices/{$folder}/{$invoice->invoice_number}.pdf";
        Storage::disk(PrivateMediaService::DISK)->put($path, $pdf->output());
        $invoice->forceFill(['pdf_path' => $path])->save();

        return $path;
    }
}
