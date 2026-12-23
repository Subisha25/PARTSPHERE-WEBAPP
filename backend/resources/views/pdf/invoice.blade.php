<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>{{ $invoice->invoice_number }}</title>
  <style>
    body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #243447; margin: 0; padding: 24px; }
    .header { border-bottom: 2px solid #102A35; padding-bottom: 12px; margin-bottom: 18px; }
    .brand { font-size: 20px; font-weight: bold; color: #102A35; letter-spacing: 1px; }
    .tagline { font-size: 9px; color: #147D72; margin-top: 2px; }
    .doc-badge { display: inline-block; padding: 4px 10px; font-size: 10px; font-weight: bold; border-radius: 4px; background: {{ $isFinal ? '#E8F4F2' : '#FBF6EC' }}; color: {{ $isFinal ? '#147D72' : '#8A611C' }}; border: 1px solid {{ $isFinal ? '#147D72' : '#D9B77E' }}; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th { background: #102A35; color: #ffffff; padding: 7px 8px; text-align: left; font-size: 10px; }
    td { border-bottom: 1px solid #E2EAE6; padding: 7px 8px; font-size: 10px; vertical-align: top; }
    .text-right { text-align: right; }
    .totals { width: 280px; margin-left: auto; margin-top: 16px; }
    .totals td { border: none; padding: 4px 8px; }
    .grand { border-top: 2px solid #102A35 !important; font-weight: bold; font-size: 12px; color: #102A35; }
    .note { margin-top: 20px; padding: 10px; background: #F4F7F5; border: 1px solid #E2EAE6; font-size: 9.5px; color: #5A6B7C; }
    .meta-table td { border: none; padding: 2px 0; }
  </style>
</head>
<body>
  <div class="header">
    <table class="meta-table">
      <tr>
        <td style="width: 60%;">
          <div class="brand">{{ $invoice->company_snapshot['name'] ?? 'PARTSPHERE' }}</div>
          <div class="tagline">{{ $invoice->company_snapshot['tagline'] ?? 'Verified Parts. Trusted Supply.' }}</div>
          @if(!empty($invoice->company_snapshot['address']))
            <div style="margin-top:4px;">{{ $invoice->company_snapshot['address'] }}</div>
          @endif
          @if(!empty($invoice->company_snapshot['gstin']))
            <div>GSTIN: {{ $invoice->company_snapshot['gstin'] }}</div>
          @endif
        </td>
        <td class="text-right" style="width: 40%;">
          <div class="doc-badge">{{ $isFinal ? 'TAX INVOICE (PAID)' : 'PROFORMA INVOICE (NOT A TAX INVOICE)' }}</div>
          <div style="margin-top:8px;"><strong>Invoice #:</strong> {{ $invoice->invoice_number }}</div>
          <div><strong>Order #:</strong> {{ $invoice->order?->order_number ?? '—' }}</div>
          <div><strong>Date:</strong> {{ $invoice->invoice_date?->format('d M Y') }}</div>
          <div><strong>Payment Status:</strong> {{ $invoice->payment_status }}</div>
        </td>
      </tr>
    </table>
  </div>

  <table class="meta-table" style="margin-bottom: 12px;">
    <tr>
      <td style="width: 55%;">
        <strong>Billed To / Buyer:</strong><br/>
        {{ $invoice->buyer_snapshot['workshop_name'] ?? '' }}<br/>
        {{ $invoice->buyer_snapshot['name'] ?? '' }}<br/>
        {{ $invoice->buyer_snapshot['address'] ?? '' }}<br/>
        {{ $invoice->buyer_snapshot['city'] ?? '' }} {{ $invoice->buyer_snapshot['state'] ?? '' }} {{ $invoice->buyer_snapshot['pincode'] ?? '' }}<br/>
        Phone: {{ $invoice->buyer_snapshot['mobile'] ?? '' }}
        @if(!empty($invoice->buyer_snapshot['gstin']))
          <br/>GSTIN: {{ $invoice->buyer_snapshot['gstin'] }}
        @endif
      </td>
      <td></td>
    </tr>
  </table>

  <table>
    <thead>
      <tr>
        <th style="width: 6%;">#</th>
        <th style="width: 34%;">Description</th>
        <th style="width: 14%;">Part No.</th>
        <th style="width: 10%;">HSN</th>
        <th class="text-right" style="width: 7%;">Qty</th>
        <th class="text-right" style="width: 10%;">Rate</th>
        <th class="text-right" style="width: 9%;">GST</th>
        <th class="text-right" style="width: 10%;">Total</th>
      </tr>
    </thead>
    <tbody>
      @foreach($invoice->items as $idx => $item)
      <tr>
        <td>{{ $idx + 1 }}</td>
        <td>{{ $item->description }}</td>
        <td>{{ $item->part_number ?: '—' }}</td>
        <td>{{ $item->hsn_code ?: '—' }}</td>
        <td class="text-right">{{ $item->quantity }}</td>
        <td class="text-right">{{ number_format((float)$item->unit_price, 2) }}</td>
        <td class="text-right">{{ number_format((float)$item->gst_rate, 1) }}%<br/><small>{{ number_format((float)$item->gst_amount, 2) }}</small></td>
        <td class="text-right">{{ number_format((float)$item->line_total, 2) }}</td>
      </tr>
      @endforeach
    </tbody>
  </table>

  <table class="totals">
    <tr><td>Subtotal</td><td class="text-right">Rs. {{ number_format((float)$invoice->subtotal, 2) }}</td></tr>
    <tr><td>GST Total</td><td class="text-right">Rs. {{ number_format((float)$invoice->gst_total, 2) }}</td></tr>
    <tr><td>Courier Charges</td><td class="text-right">Rs. {{ number_format((float)$invoice->courier_charges, 2) }}</td></tr>
    @if((float)$invoice->discount_amount > 0)
    <tr><td>Discount</td><td class="text-right">- Rs. {{ number_format((float)$invoice->discount_amount, 2) }}</td></tr>
    @endif
    <tr><td class="grand">Grand Total</td><td class="grand text-right">Rs. {{ number_format((float)$invoice->grand_total, 2) }}</td></tr>
  </table>

  <div class="note">
    @if($isFinal)
      <strong>Final Tax Invoice:</strong> Issued after independent Super Admin payment verification. This document is locked and archived for compliance.
    @else
      <strong>Notice:</strong> This is a Proforma Invoice / Order Confirmation issued before payment receipt. It is <strong>NOT</strong> a paid tax invoice. A final tax invoice will be issued only after offline payment verification by Super Admin.
    @endif
  </div>
</body>
</html>
