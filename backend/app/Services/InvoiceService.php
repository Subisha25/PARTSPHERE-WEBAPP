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
    public function generate(Order $order, string $type, ?User $actor = null): Invoice
    {
        $existing = Invoice::query()
            ->where('order_id', $order->id)
            ->where('invoice_type', $type)
            ->first();

        if ($existing) {
            return $existing->load('items');
        }

        $order->loadMissing(['items.part', 'technicianProfile.user']);

        $prefixKey = $type === 'FINAL' ? 'final_invoice_prefix' : 'proforma_invoice_prefix';
        $prefix = (string) (Setting::query()->where('key', $prefixKey)->value('value') ?: ($type === 'FINAL' ? 'PS-INV-' : 'PS-PI-'));

        $sequence = str_pad((string) (Invoice::query()->where('invoice_type', $type)->count() + 1), 5, '0', STR_PAD_LEFT);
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
            'payment_status' => $type === 'FINAL' ? 'PAID' : 'UNPAID',
            'is_locked' => $type === 'FINAL',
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

    public function renderAndStorePdf(Invoice $invoice): string
    {
        $invoice->loadMissing(['items', 'order']);

        $pdf = Pdf::loadView('pdf.invoice', [
            'invoice' => $invoice,
            'isFinal' => $invoice->invoice_type === 'FINAL',
        ])->setPaper('a4', 'portrait');

        $path = "invoices/{$invoice->invoice_type}/{$invoice->invoice_number}.pdf";
        Storage::disk(PrivateMediaService::DISK)->put($path, $pdf->output());
        $invoice->forceFill(['pdf_path' => $path])->save();

        return $path;
    }
}
