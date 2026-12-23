# PARTSPHERE — API Documentation (Phase 1 & Phase 2)

**Base URL (Local):** `http://127.0.0.1:8000/api/v1`  
**Auth Scheme:** Laravel Sanctum Bearer Token (`Authorization: Bearer <token>`)  
**Content Type:** `application/json` (or `multipart/form-data` for file uploads)  
**Global API Rate Limit:** `60` requests/minute (`throttleApi('60,1')`)

All JSON responses follow a standard envelope:
```json
{
  "success": true,
  "message": "Human-readable status message.",
  "data": {}
}
```
Validation failures return HTTP `422`:
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "field_name": ["Error detail message."]
  }
}
```

---

## 1. System Health

### `GET /health`
- **Auth:** None (Public)
- **Role:** Any
- **200 Response:**
```json
{
  "success": true,
  "message": "PARTSPHERE API is healthy.",
  "data": {
    "app": "PARTSPHERE",
    "version": "v1",
    "phase": 2,
    "database_connected": true,
    "database_driver": "mysql",
    "timestamp": "2026-12-23T10:30:00+00:00"
  }
}
```
- **503:** Returned if database connection is unavailable.

---

## 2. Mobile OTP Verification (Phase 2)

### `POST /otp/send`
- **Auth:** None (Public) — Rate limited `5` req/min
- **Request Body:**
```json
{
  "mobile": "9876543210",
  "purpose": "TECHNICIAN_REGISTRATION"
}
```
- **200 Response** (plaintext OTP is **never** returned):
```json
{
  "success": true,
  "message": "OTP sent via SMS to your mobile number.",
  "data": {
    "mobile": "9876543210",
    "masked_mobile": "******3210",
    "delivery_channel": "sms",
    "expires_in_seconds": 300,
    "resend_cooldown_seconds": 60,
    "max_attempts": 5
  }
}
```
- **Errors:** `422` invalid or already-registered mobile • `429` resend cooldown / throttle • `503` SMS provider disabled/unconfigured or local test mode blocked in production.

### `POST /otp/verify`
- **Auth:** None (Public) — Rate limited `10` req/min
- **Request Body:**
```json
{
  "mobile": "9876543210",
  "otp": "482913",
  "purpose": "TECHNICIAN_REGISTRATION"
}
```
- **200 Response:**
```json
{
  "success": true,
  "message": "Mobile number verified successfully.",
  "data": {
    "mobile": "9876543210",
    "verified_at": "2026-12-23T10:31:00+00:00",
    "otp_verification_token": "<64-char-single-use-token>",
    "registration_token_expires_at": "2026-12-23T11:01:00+00:00"
  }
}
```
- **Errors:** `422` invalid/expired/missing OTP • `429` max attempts exceeded or throttled.

---

## 3. Authentication & Technician Registration

### `POST /auth/login`
- **Auth:** None (Public) — Rate limited `10` req/min
- **Allowed Roles:** `SUPER_ADMIN`, `TECHNICIAN` (`VENDOR` accounts always receive `403`)
- **Request Body:**
```json
{
  "email": "user@example.com",
  "password": "your-password",
  "device_name": "partsphere-web"
}
```
- **200 Response:** Returns `{ token, user }`.
- **Errors:** `401` invalid credentials • `403` inactive account or `VENDOR` role blocked • `422` validation error • `429` throttled.

### `POST /auth/register-technician` (Phase 2)
- **Auth:** None (Public, requires valid single-use `otp_verification_token`) — Rate limited `5` req/min
- **Request Body:**
```json
{
  "name": "Ramesh Kumar",
  "mobile": "9876543210",
  "otp_verification_token": "<64-char-single-use-token>",
  "email": "workshop@example.com",
  "password": "SecurePassword1",
  "password_confirmation": "SecurePassword1",
  "workshop_name": "Kumar Auto Garage",
  "workshop_address": "45 MG Road Industrial Area",
  "city": "Pune",
  "district": "Pune",
  "state": "Maharashtra",
  "pincode": "411001",
  "years_of_experience": 8,
  "business_details": "Multi-brand passenger cars",
  "gstin": "27ABCDE1234F1Z5"
}
```
- **201 Response:** Creates `User` + `TechnicianProfile` (`PENDING`), consumes OTP token, returns `{ token, user }`.
- **Errors:** `422` duplicate mobile/email, weak password, invalid pincode/GSTIN, or invalid/expired/reused OTP token.

### `GET /auth/me`
- **Auth:** Required (`auth:sanctum`, `active`)
- **200 Response:** Returns current user profile, role, unread notification count, and `technician_profile` summary (if applicable).

### `POST /auth/logout`
- **Auth:** Required (`auth:sanctum`, `active`)
- **200 Response:** Revokes current Sanctum token immediately.

---

## 4. Notifications (Shared)

- **Auth:** Required (`SUPER_ADMIN` or `TECHNICIAN`)
- `GET /notifications` — Latest 50 in-app notifications for authenticated user.
- `POST /notifications/{id}/read` — Marks notification as read (`404` if not owned by caller).
- `POST /notifications/read-all` — Marks all unread notifications as read.

---

## 5. Technician Endpoints (`role:TECHNICIAN`)

### `GET /technician/dashboard`
- Returns `verification_status`, `can_request_parts`, workshop summary, order/request counts, and recent notifications.

### `GET /technician/verification` (Phase 2)
- Returns full technician profile, 5-item mandatory document checklist, `all_documents_uploaded`, and verification status history.

### `POST /technician/documents` (Phase 2)
- **Content-Type:** `multipart/form-data`
- **Fields:**
  - `document_type`: `WORKSHOP_FRONT` | `VISITING_CARD` | `IDENTITY_PROOF` | `ADDRESS_PROOF` | `LIVE_SELFIE`
  - `file`: Max `5 MB`; JPG/PNG/WEBP (PDF allowed only for `IDENTITY_PROOF`, `ADDRESS_PROOF`, `VISITING_CARD`)
  - `capture_source`: optional `UPLOAD` | `CAMERA`
  - `camera_label`, `facing_mode`: optional camera metadata
- **Allowed only when status is `PENDING` or `MORE_INFO_REQUIRED`.**
- **201 Response:** Document metadata (never returns raw `file_path` or `disk`).
- **Errors:** `403` wrong status • `422` invalid MIME, executable file, PDF for selfie/workshop front, or >5 MB.

### `GET /technician/documents/{document}/file` (Phase 2)
- **Query:** optional `?download=1`
- Streams the caller's **own** document from private storage with `X-Content-Type-Options: nosniff`.
- **Errors:** `401` unauthenticated • `403` attempting to view another technician's document • `404` missing file.

### `POST /technician/verification/submit` (Phase 2)
- Requires all 5 mandatory documents uploaded; transitions `PENDING` / `MORE_INFO_REQUIRED` → `UNDER_REVIEW`, writes history + audit log, notifies Super Admins.
- **Errors:** `422` missing required documents or invalid lifecycle status.

### `GET /technician/parts-requests/access-check` (Phase 2 Gate)
- **Middleware:** `verified.technician`
- **200:** Only if `verification_status === 'VERIFIED'`.
- **403:** For `PENDING`, `UNDER_REVIEW`, `MORE_INFO_REQUIRED`, `REJECTED`, or `SUSPENDED`.

---

## 6. Super Admin Endpoints (`role:SUPER_ADMIN`)

All return `403` for `TECHNICIAN` and `401` for unauthenticated callers.

### Phase 1 Admin Endpoints
- `GET /admin/dashboard` — 12 live KPI metrics, dual inventory split, request pipeline, recent audit logs, DB summary.
- `GET /admin/audit-logs?page=1&per_page=20&search=&module=` — Paginated audit trail.
- `GET /admin/settings` — Grouped platform settings.
- `PUT /admin/settings` — Body: `{ "settings": [{ "key": "...", "value": "..." }] }`.
- `GET /admin/module-status/{module}` — Backing DB table existence and row counts for Phase 3–7 modules.

### Phase 2 Technician Management & Verification Endpoints
- `GET /admin/technicians?page=1&per_page=15&search=&status=&state=` — Paginated list + status summary counts.
- `GET /admin/technicians/pending` — Filtered to `PENDING`, `UNDER_REVIEW`, `MORE_INFO_REQUIRED`.
- `GET /admin/technicians/{profile}` — Full profile, `allowed_next_statuses`, 5-item document checklist with SHA-256 hashes, and verification history.
- `GET /admin/technicians/{profile}/documents/{document}/file?download=1` — Streams private verification document securely.
- `POST /admin/technicians/{profile}/documents/{document}/review`
  - Body: `{ "review_status": "APPROVED|REUPLOAD_REQUIRED|REJECTED|PENDING", "review_notes": "..." }` (`review_notes` required when `REJECTED` or `REUPLOAD_REQUIRED`).
- `POST /admin/technicians/{profile}/status`
  - Body: `{ "status": "UNDER_REVIEW|MORE_INFO_REQUIRED|VERIFIED|REJECTED|SUSPENDED", "reason": "...", "admin_notes": "..." }`
  - `reason` is **mandatory** for `REJECTED`, `MORE_INFO_REQUIRED`, and `SUSPENDED`.
  - Backend enforces valid transitions from `VerificationStatus::allowedAdminTransitions()` and requires all 5 documents before transitioning to `VERIFIED`.
  - Records `technician_verifications`, `audit_logs`, and technician `notifications` inside a DB transaction.
