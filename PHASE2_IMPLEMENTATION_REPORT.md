# PARTSPHERE — Phase 2 Implementation Report

**Phase:** 2 — Technician Registration, OTP Verification, Live Camera Capture & Admin Approval  
**Platform:** PARTSPHERE (*Verified Parts. Trusted Supply.*)  
**Workspace Path:** `D:\New Pcs\partsphere`  
**Database Verified:** MySQL `8.4.7` (`partsphere`, all 46 tables using `InnoDB`)  
**Automated Test Engine:** PHPUnit `11.5.58` on isolated SQLite `:memory:`

---

## 1. What Was Implemented

1. **MySQL 8.4.7 InnoDB Activation & Migration Execution**
   - Updated `backend/config/database.php` to explicitly enforce `'engine' => 'InnoDB'` for both `mysql` and `mariadb` connections (WAMP64 defaulted to `MyISAM`, which breaks foreign keys, transactions, and `utf8mb4` unique key lengths).
   - Created the `partsphere` MySQL database (`utf8mb4_unicode_ci`), executed all 15 migrations cleanly, verified all 46 tables are `InnoDB`, and seeded only the initial Super Admin account, system settings, and reference catalogue data.
2. **Secure Mobile OTP Verification Foundation**
   - Added `otp_verifications` table with bcrypt-hashed OTP codes (`Hash::make()`), expiration (`OTP_EXPIRY_MINUTES`, default 5), maximum attempt limit (`OTP_MAX_ATTEMPTS`, default 5), resend cooldown (`OTP_RESEND_COOLDOWN_SECONDS`, default 60), single-use registration verification token (`verification_token_hash` + `consumed_at`), and route rate limiting (`throttle:5,1` send, `throttle:10,1` verify).
   - Configurable SMS driver (`OTP_SMS_DRIVER`: `http` | `local_test` | `disabled`).
   - `disabled` returns `503` honestly (no fake OTP success).
   - `local_test` is **unconditionally blocked in production** (`app()->isProduction()`) and never exposes OTP plaintext in API responses; in `local` mode only, it writes to `storage/logs/otp-local.log` (gitignored).
3. **Technician Registration Flow**
   - Multi-step registration wizard (`/register`) collecting mobile OTP verification, full name, email, password, workshop name, address, city, district, state, pincode, years of experience, optional GSTIN, business details, and 5 mandatory documents.
   - Prevents duplicate mobile and email registrations on the backend.
   - Creates `User` (`TECHNICIAN`) + `TechnicianProfile` (`PENDING`) + initial `TechnicianVerification` history record + audit log + notifications inside a single DB transaction.
4. **Reusable `LiveCameraCapture.tsx` Component**
   - Uses `navigator.mediaDevices.getUserMedia()` and `enumerateDevices()`.
   - Prefers `user` facing mode for live selfies and `environment` for workshop/card photos with graceful fallback for single-webcam laptops and USB webcams.
   - Multi-camera dropdown selector when more than one video input exists.
   - Live preview → `<canvas>` snapshot → review preview → Retake or Confirm & Use (uploads only after user confirmation).
   - Stops all media stream tracks on close/unmount/device switch.
   - Handles insecure context, permission denied, no camera detected, and camera-in-use errors clearly.
5. **Private Secure Document Storage & Streaming**
   - Dedicated `private` disk (`storage/app/private/documents`, `serve => false`).
   - UUID filenames, MIME allowlist validation (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`; PDF disallowed for `LIVE_SELFIE` and `WORKSHOP_FRONT`), executable extension blocklist, 5 MB max size, and SHA-256 hashing.
   - Authorized streaming endpoints enforce `TechnicianPolicy::viewDocument()` and send `X-Content-Type-Options: nosniff` and `Cache-Control: private, no-store, max-age=0`.
6. **Super Admin Verification Console & Status Lifecycle**
   - Full lifecycle (`PENDING`, `UNDER_REVIEW`, `MORE_INFO_REQUIRED`, `VERIFIED`, `REJECTED`, `SUSPENDED`) with transition validation enforced server-side via `VerificationStatus::canAdminTransitionTo()`.
   - Mandatory reason/instruction enforced for `REJECTED`, `MORE_INFO_REQUIRED`, and `SUSPENDED`.
   - Individual document review (`APPROVED`, `REJECTED`, `REUPLOAD_REQUIRED`, `PENDING`) with notes.
   - Audit logs and in-app notifications generated for registration, submission, document review, approval, rejection, more-info requests, and suspension.
   - Backend middleware `EnsureTechnicianVerified` (`verified.technician`) protects `/api/v1/technician/parts-requests/access-check` (and will protect all Phase 4 parts request routes).
   - Preserves zero Vendor login access (`VENDOR` role remains blocked).

---

## 2. Files Created & Modified

### Backend Created
- `backend/database/migrations/2026_12_23_120001_create_otp_verifications_table.php`
- `backend/app/Enums/DocumentType.php`
- `backend/app/Enums/DocumentReviewStatus.php`
- `backend/app/Models/OtpVerification.php`
- `backend/app/Models/TechnicianDocument.php`
- `backend/app/Models/TechnicianVerification.php`
- `backend/app/Services/SmsOtpService.php`
- `backend/app/Services/DocumentStorageService.php`
- `backend/app/Services/NotificationService.php`
- `backend/app/Http/Middleware/EnsureTechnicianVerified.php`
- `backend/app/Policies/TechnicianPolicy.php`
- `backend/app/Http/Requests/Auth/SendOtpRequest.php`
- `backend/app/Http/Requests/Auth/VerifyOtpRequest.php`
- `backend/app/Http/Requests/Auth/RegisterTechnicianRequest.php`
- `backend/app/Http/Requests/Technician/UploadTechnicianDocumentRequest.php`
- `backend/app/Http/Requests/Admin/ReviewTechnicianDocumentRequest.php`
- `backend/app/Http/Requests/Admin/UpdateTechnicianStatusRequest.php`
- `backend/app/Http/Controllers/Api/V1/OtpController.php`
- `backend/app/Http/Controllers/Api/V1/TechnicianRegistrationController.php`
- `backend/app/Http/Controllers/Api/V1/TechnicianVerificationController.php`
- `backend/app/Http/Controllers/Api/V1/AdminTechnicianController.php`
- `backend/tests/Feature/Phase2TechnicianVerificationTest.php`

### Backend Modified
- `backend/config/database.php` (`engine => 'InnoDB'` for `mysql` & `mariadb`)
- `backend/config/services.php` (added `otp` configuration block)
- `backend/app/Enums/VerificationStatus.php` (added `allowsDocumentUpload`, `allowedAdminTransitions`, `canAdminTransitionTo`, `requiresReason`)
- `backend/app/Models/TechnicianProfile.php` (added `documents()` & `verifications()` relationships)
- `backend/app/Http/Controllers/Controller.php` (added `AuthorizesRequests` trait)
- `backend/app/Providers/AppServiceProvider.php` (registered policies via `Gate::policy()`)
- `backend/bootstrap/app.php` (registered `verified.technician` middleware alias)
- `backend/routes/api.php` (added Phase 2 routes; updated health check phase to `2`)
- `backend/database/seeders/DatabaseSeeder.php` (strict production guard against missing `SEED_ADMIN_PASSWORD`)
- `backend/.env.example` (added OTP SMS env configuration; MySQL defaults)
- `backend/phpunit.xml` (added test-only seed admin credentials)
- `backend/tests/Feature/Phase1AuthAndRbacTest.php` (updated health phase assertion to `2` and test password fallback)

### Frontend Created
- `frontend/src/components/camera/LiveCameraCapture.tsx`
- `frontend/src/components/documents/DocumentPreviewModal.tsx`
- `frontend/src/pages/TechnicianRegisterPage.tsx`
- `frontend/src/pages/TechnicianVerificationPage.tsx`
- `frontend/src/pages/AdminTechniciansPage.tsx`
- `frontend/src/pages/AdminTechnicianDetailPage.tsx`

### Frontend Modified
- `frontend/src/types/index.ts` (added Phase 2 TypeScript interfaces)
- `frontend/src/context/AuthContext.tsx` (added `establishSession()` helper)
- `frontend/src/config/navigation.ts` (promoted Phase 2 navigation links from placeholder badges)
- `frontend/src/pages/LoginPage.tsx` (added `/register` link for technicians)
- `frontend/src/App.tsx` (wired all Phase 2 public, technician, and admin routes)

---

## 3. Verification & Test Results

| Check | Command | Result | Environment |
| --- | --- | --- | --- |
| Backend Migrations | `php artisan migrate --seed --force` | **PASS** — 15/15 migrations Ran, 46 `InnoDB` tables | **MySQL 8.4.7 (`partsphere`)** |
| Migration Status | `php artisan migrate:status` | **PASS** — Batch `[1] Ran` for all 15 migrations | **MySQL 8.4.7 (`partsphere`)** |
| API Route Listing | `php artisan route:list --path=api` | **PASS** — 27 routes registered | Laravel 12 |
| Automated Tests | `php artisan test` | **PASS** — **16 passed (156 assertions), 0 failed** (2.90s) | **SQLite `:memory:`** (isolated) |
| Frontend Build | `npm run build` (`tsc -b && vite build`) | **PASS** — 0 errors (1.11s) | Vite 8.4.5 / TS 7.1 |
| Frontend Lint | `npm run lint` (`oxlint`) | **PASS** — 0 errors, 11 non-blocking style warnings | oxlint 1.98 |

---

## 4. Known Limitations & Pending Work

- **Live SMS Gateway:** `OTP_SMS_DRIVER=http` is wired to accept a Bearer-authenticated SMS endpoint (`OTP_SMS_ENDPOINT`, `OTP_SMS_API_KEY`, `OTP_SMS_SENDER_ID`). Actual carrier DLT/template approval and live SMS credentials must be configured before production launch.
- **Automated Tests Database:** PHPUnit tests use isolated SQLite `:memory:` so test runs never alter the live MySQL `partsphere` database; migrations and schema were verified directly against MySQL `8.4.7`.
- **Minor Lint Warnings:** `oxlint` reports 11 non-blocking warnings (`react(set-state-in-effect)` and `only-export-components`), zero errors.
- **Upcoming Phases (Not Started):**
  - Phase 3: Vendor management, physical verification visits, parts catalogue, vehicle compatibility, and dual warehouse/vendor stock.
  - Phase 4: Full multi-part technician requests, admin inspection, actual part photos, and quotation revision history.
  - Phase 5: Vendor procurement, orders, offline payment verification, and Proforma/Final PDF GST invoices.
  - Phase 6: Packing video/photo evidence, courier tracking, unboxing evidence, and disputes.
  - Phase 7: Reports, notification hardening, and final security review.
