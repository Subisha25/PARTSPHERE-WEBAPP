<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>PARTSPHERE {{ ucfirst($type) }} Report</title>
  <style>
    body { font-family: DejaVu Sans, sans-serif; font-size: 9px; color: #243447; margin: 18px; }
    .hdr { border-bottom: 2px solid #102A35; padding-bottom: 8px; margin-bottom: 12px; }
    .brand { font-size: 16px; font-weight: bold; color: #102A35; }
    .sub { font-size: 9px; color: #147D72; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th { background: #102A35; color: #fff; padding: 5px 6px; text-align: left; font-size: 8px; text-transform: uppercase; }
    td { border-bottom: 1px solid #E2EAE6; padding: 4px 6px; font-size: 8px; vertical-align: top; }
    .empty { text-align: center; color: #8292A1; padding: 18px; }
  </style>
</head>
<body>
  <div class="hdr">
    <div class="brand">PARTSPHERE — {{ strtoupper(str_replace('-', ' ', $type)) }} REPORT</div>
    <div class="sub">Generated {{ now()->format('d M Y, h:i A') }} • Verified Parts. Trusted Supply.</div>
  </div>

  @if(count($rows) === 0)
    <div class="empty">No records matched the selected filters.</div>
  @else
    @php $headers = array_keys((array) $rows[0]); @endphp
    <table>
      <thead>
        <tr>
          @foreach($headers as $h)
            <th>{{ str_replace('_', ' ', $h) }}</th>
          @endforeach
        </tr>
      </thead>
      <tbody>
        @foreach($rows as $row)
          @php $arr = (array) $row; @endphp
          <tr>
            @foreach($headers as $h)
              <td>{{ $arr[$h] === null || $arr[$h] === '' ? '—' : $arr[$h] }}</td>
            @endforeach
          </tr>
        @endforeach
      </tbody>
    </table>
  @endif
</body>
</html>
