<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>{{ $invoice->invoice_number }}</title>
  <style>
    body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #243447; margin: 0; padding: 24px; }
    .header { border-bottom: 2px solid #102A35; padding-bottom: 12px; margin-bottom: 16px; }
    .brand { font-size: 20px; font-weight: bold; color: #102A35; letter-spacing: 0.6px; }
    .tagline { font-size: 9px; color: #147D72; margin-top: 2px; }
    .doc-badge { display: inline-block; padding: 4px 10px; font-size: 10px; font-weight: bold; border-radius: 4px; background: {{ $isFinal ? '#E8F4F2' : '#FBF6EC' }}; color: {{ $isFinal ? '#147D72' : '#8A611C' }}; border: 1px solid {{ $isFinal ? '#147D72' : '#D9B77E' }}; }
    .tax-badge { display: inline-block; margin-top: 4px; padding: 2px 8px; font-size: 9px; font-weight: bold; border-radius: 3px; background: {{ $gstApplicable ? '#EEF4FF' : '#F4F7F5' }}; color: {{ $gstApplicable ? '#1D4ED8' : '#475467' }}; border: 1px solid {{ $gstApplicable ? '#C7D7FE' : '#CBD8D2' }}; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th { background: #102A35; color: #ffffff; padding: 7px 8px; text-align: left; font-size: 10px; }
    td { border-bottom: 1px solid #E2EAE6; padding: 7px 8px; font-size: 10px; vertical-align: top; }
    .text-right { text-align: right; }
    .totals { width: 280px; margin-left: auto; margin-top: 16px; }
    .totals td { border: none; padding: 4px 8px; }
    .grand { border-top: 2px solid #102A35 !important; font-weight: bold; font-size: 12px; color: #102A35; }
    .note { margin-top: 18px; padding: 10px; background: #F4F7F5; border: 1px solid #E2EAE6; font-size: 9.5px; color: #5A6B7C; }
    .meta-table td { border: none; padding: 2px 0; }
    .dates-box { margin-top: 12px; border: 1px solid #E2EAE6; background: #F4F7F5; padding: 8px 12px; }
    .dates-box td { border: none; padding: 3px 6px; font-size: 9.5px; }
    .part-thumb { width: 42px; height: 42px; object-fit: cover; border-radius: 4px; border: 1px solid #CBD8D2; }
  </style>
</head>
<body>
  @php
    $gstOn = (bool) ($gstApplicable ?? ($invoice->gst_applicable ?? ((float) $invoice->gst_total > 0)));
    $thumbs = $itemImages ?? [];
  @endphp

  <div class="header">
    <table class="meta-table">
      <tr>
        <td style="width: 56%;">
          <div class="brand">{{ $invoice->company_snapshot['name'] ?? 'VRepair' }}</div>
          <div class="tagline">{{ $invoice->company_snapshot['tagline'] ?? 'Verified Parts. Trusted Repairs.' }}</div>
          @if(!empty($invoice->company_snapshot['address']))
            <div style="margin-top:4px;">{{ $invoice->company_snapshot['address'] }}</div>
          @endif
          @if($gstOn && !empty($invoice->company_snapshot['gstin']))
            <div>GSTIN: {{ $invoice->company_snapshot['gstin'] }}</div>
          @endif
        </td>
        <td class="text-right" style="width: 44%;">
          <div class="doc-badge">{{ $gstOn ? 'GST TAX INVOICE' : 'NON-GST INVOICE' }}</div>
          <div><span class="tax-badge">PAYMENT: {{ $isFinal ? 'VERIFIED / PAID' : 'PENDING' }}</span></div>
          <div style="margin-top:8px;"><strong>Invoice #:</strong> {{ $invoice->invoice_number }}</div>
          <div><strong>Order #:</strong> {{ $invoice->order?->order_number ?? '—' }}</div>
          <div><strong>Order Status:</strong> {{ $invoice->order?->status ?? '—' }}</div>
          <div><strong>Invoice Date:</strong> {{ $invoice->invoice_date?->format('d M Y') }}</div>
        </td>
      </tr>
    </table>
  </div>

  <table class="meta-table" style="margin-bottom: 10px;">
    <tr>
      <td style="width: 55%;">
        <strong>Billed To / Technician:</strong><br/>
        {{ $invoice->buyer_snapshot['workshop_name'] ?? '' }}<br/>
        {{ $invoice->buyer_snapshot['name'] ?? '' }}<br/>
        {{ $invoice->buyer_snapshot['address'] ?? '' }}<br/>
        {{ $invoice->buyer_snapshot['city'] ?? '' }} {{ $invoice->buyer_snapshot['state'] ?? '' }} {{ $invoice->buyer_snapshot['pincode'] ?? '' }}<br/>
        Phone: {{ $invoice->buyer_snapshot['mobile'] ?? '' }}
        @if(!empty($invoice->gstin) || !empty($invoice->buyer_snapshot['gstin']))
          <br/><strong>GSTIN:</strong> {{ $invoice->gstin ?: $invoice->buyer_snapshot['gstin'] }}
        @endif
      </td>
      <td style="width: 45%; vertical-align: top;">
        <div class="dates-box">
          <strong>Fulfilment &amp; Payment Tracking</strong>
          <table class="meta-table" style="margin-top:4px;">
            <tr><td><strong>Payment:</strong> {{ $invoice->payment_status }}</td></tr>
            <tr><td><strong>Packing Date:</strong> {{ $invoice->packed_date ? \Carbon\Carbon::parse($invoice->packed_date)->format('d M Y') : 'Pending' }}</td></tr>
            <tr><td><strong>Shipped Date:</strong> {{ $invoice->shipped_date ? \Carbon\Carbon::parse($invoice->shipped_date)->format('d M Y') : 'Pending' }}</td></tr>
            <tr><td><strong>Delivery Date:</strong> {{ $invoice->delivered_date ? \Carbon\Carbon::parse($invoice->delivered_date)->format('d M Y') : 'Pending' }}</td></tr>
            @if(!empty($invoice->courier_company) || !empty($invoice->tracking_number))
              <tr><td><strong>Courier / Tracking:</strong> {{ $invoice->courier_company ?: '—' }} {{ $invoice->tracking_number ? "• {$invoice->tracking_number}" : '' }}</td></tr>
            @endif
          </table>
        </div>
      </td>
    </tr>
  </table>

  <table>
    <thead>
      <tr>
        <th style="width: 5%;">#</th>
        <th style="width: {{ $gstOn ? '31%' : '39%' }};">Part Description</th>
        <th style="width: 14%;">Part No.</th>
        <th style="width: 12%;">Image</th>
        <th class="text-right" style="width: 7%;">Qty</th>
        <th class="text-right" style="width: 11%;">Rate</th>
        @if($gstOn)
        <th class="text-right" style="width: 10%;">GST</th>
        @endif
        <th class="text-right" style="width: 10%;">Amount</th>
      </tr>
    </thead>
    <tbody>
      @foreach($invoice->items as $idx => $item)
      <tr>
        <td>{{ $idx + 1 }}</td>
        <td>{{ $item->description }}</td>
        <td>{{ $item->part_number ?: '—' }}</td>
        <td>
          @if(!empty($thumbs[$idx]))
            <img src="{{ $thumbs[$idx] }}" class="part-thumb" alt="Part" />
          @else
            <span style="color:#8292A1;font-size:9px;">—</span>
          @endif
        </td>
        <td class="text-right">{{ $item->quantity }}</td>
        <td class="text-right">{{ number_format((float)$item->unit_price, 2) }}</td>
        @if($gstOn)
        <td class="text-right">{{ number_format((float)$item->gst_rate, 1) }}%<br/><small>{{ number_format((float)$item->gst_amount, 2) }}</small></td>
        @endif
        <td class="text-right">{{ number_format((float)$item->line_total, 2) }}</td>
      </tr>
      @endforeach
    </tbody>
  </table>

  <table class="totals">
    <tr><td>Subtotal</td><td class="text-right">Rs. {{ number_format((float)$invoice->subtotal, 2) }}</td></tr>
    @if($gstOn)
    <tr><td>GST Total</td><td class="text-right">Rs. {{ number_format((float)$invoice->gst_total, 2) }}</td></tr>
    @endif
    <tr><td>Courier Charges</td><td class="text-right">Rs. {{ number_format((float)$invoice->courier_charges, 2) }}</td></tr>
    @if((float)$invoice->discount_amount > 0)
    <tr><td>Discount</td><td class="text-right">- Rs. {{ number_format((float)$invoice->discount_amount, 2) }}</td></tr>
    @endif
    <tr><td class="grand">Grand Total</td><td class="grand text-right">Rs. {{ number_format((float)$invoice->grand_total, 2) }}</td></tr>
  </table>

  <div class="note">
    <strong>{{ $gstOn ? 'GST Tax Invoice' : 'Non-GST Invoice' }}:</strong>
    @if(!$gstOn)
      No GST has been charged on this transaction.
    @endif
    Generated from the confirmed order and updated with delivery and payment confirmation details.
    @if($isFinal)
      Payment has been confirmed as <strong>SUCCESS</strong> by VRepair Super Admin.
    @else
      Payment status is currently <strong>PENDING</strong> until confirmed by VRepair Super Admin.
    @endif
  </div>
</body>
</html>
