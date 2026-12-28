<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{ $eventTitle }}</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F7F5;font-family:Inter,Arial,Helvetica,sans-serif;color:#243447;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F7F5;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E2EAE6;border-radius:12px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background-color:#102A35;padding:22px 28px;border-bottom:3px solid #D9B77E;">
              <div style="font-size:18px;font-weight:700;letter-spacing:1.2px;color:#FFFFFF;"><span style="color:#35B7A1;">V</span>Repair</div>
              <div style="font-size:11px;color:#35B7A1;margin-top:3px;letter-spacing:0.4px;">Verified Parts. Trusted Repairs.</div>
            </td>
          </tr>

          <!-- Status Accent -->
          <tr>
            <td style="padding:26px 28px 8px 28px;">
              @php
                $badgeBg = match($severity) {
                  'success' => '#E8F4F2',
                  'warning' => '#FBF6EC',
                  'danger' => '#FEF3F2',
                  default => '#EEF4FF',
                };
                $badgeText = match($severity) {
                  'success' => '#147D72',
                  'warning' => '#8A611C',
                  'danger' => '#B42318',
                  default => '#1D4ED8',
                };
              @endphp
              <span style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:{{ $badgeBg }};color:{{ $badgeText }};font-size:11px;font-weight:600;letter-spacing:0.3px;">
                {{ str_replace('_', ' ', $eventType) }}
              </span>
              <h1 style="margin:12px 0 0 0;font-size:20px;line-height:1.3;color:#102A35;">{{ $eventTitle }}</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:12px 28px 20px 28px;font-size:14px;line-height:1.6;color:#243447;">
              <p style="margin:0 0 12px 0;">Hello {{ $recipientName }},</p>
              <p style="margin:0 0 16px 0;">{{ $eventMessage }}</p>

              @if(!empty($referenceNumber) || !empty($details))
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F7F5;border:1px solid #E2EAE6;border-radius:8px;margin:12px 0 18px 0;">
                  @if(!empty($referenceNumber))
                    <tr>
                      <td style="padding:10px 14px;font-size:12px;color:#5A6B7C;border-bottom:1px solid #E2EAE6;width:42%;">Reference Number</td>
                      <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#102A35;font-family:monospace;border-bottom:1px solid #E2EAE6;">{{ $referenceNumber }}</td>
                    </tr>
                  @endif
                  @foreach($details as $label => $value)
                    <tr>
                      <td style="padding:9px 14px;font-size:12px;color:#5A6B7C;border-bottom:1px solid #E2EAE6;width:42%;">{{ $label }}</td>
                      <td style="padding:9px 14px;font-size:12px;font-weight:600;color:#243447;border-bottom:1px solid #E2EAE6;">{{ $value }}</td>
                    </tr>
                  @endforeach
                </table>
              @endif

              @if(!empty($ctaUrl))
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:20px;">
                  <tr>
                    <td style="border-radius:8px;background-color:#147D72;">
                      <a href="{{ $ctaUrl }}" style="display:inline-block;padding:11px 22px;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;border-radius:8px;">
                        {{ $ctaLabel }}
                      </a>
                    </td>
                  </tr>
                </table>
              @endif
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 28px;background-color:#F4F7F5;border-top:1px solid #E2EAE6;font-size:11px;line-height:1.5;color:#5A6B7C;">
              <p style="margin:0 0 6px 0;">This is an automated notification from <strong>VRepair</strong>. Please do not reply with sensitive credentials or payment secrets.</p>
              <p style="margin:0;color:#8292A1;">Verified Parts. Trusted Repairs. • For security, identity documents and private attachments are never linked directly in email.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
