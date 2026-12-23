# PARTSPHERE — Project Structure

Workspace root: `D:\New Pcs\partsphere`

```text
partsphere/
├── README.md
├── .gitignore
├── PHASE2_IMPLEMENTATION_REPORT.md
├── PARTSPHERE_API_DOCUMENTATION.md
├── PARTSPHERE_DATABASE_DOCUMENTATION.md
├── PARTSPHERE_LOCAL_SETUP_GUIDE.md
├── PARTSPHERE_PROJECT_STRUCTURE.md
├── backend/                                      # PHP 8.2 + Laravel 12 + Sanctum 4.5
│   ├── .env.example                              # MySQL + OTP + Seeder env template
│   ├── bootstrap/app.php                         # Middleware aliases (role, active, verified.technician) & JSON exceptions
│   ├── config/
│   │   ├── cors.php                              # CORS origins for frontend dev/prod
│   │   ├── database.php                          # InnoDB enforced for MySQL & MariaDB
│   │   ├── filesystems.php                       # Private disk (storage/app/private/documents, serve=false)
│   │   └── services.php                          # OTP SMS provider configuration
│   ├── routes/api.php                            # 27 versioned REST API endpoints (/api/v1/*)
│   ├── app/
│   │   ├── Enums/
│   │   │   ├── UserRole.php                      # SUPER_ADMIN, TECHNICIAN, VENDOR (canLogin=false for VENDOR)
│   │   │   ├── VerificationStatus.php            # Lifecycle transitions & mandatory reason rules
│   │   │   ├── DocumentType.php                  # 5 mandatory technician document types
│   │   │   └── DocumentReviewStatus.php          # PENDING, APPROVED, REJECTED, REUPLOAD_REQUIRED
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Controller.php                # Base controller with AuthorizesRequests
│   │   │   │   └── Api/V1/
│   │   │   │       ├── AuthController.php
│   │   │   │       ├── OtpController.php
│   │   │   │       ├── TechnicianRegistrationController.php
│   │   │   │       ├── TechnicianVerificationController.php
│   │   │   │       ├── TechnicianDashboardController.php
│   │   │   │       ├── AdminDashboardController.php
│   │   │   │       ├── AdminTechnicianController.php
│   │   │   │       ├── AdminAuditLogController.php
│   │   │   │       ├── AdminSettingController.php
│   │   │   │       ├── AdminModuleStatusController.php
│   │   │   │       └── NotificationController.php
│   │   │   ├── Middleware/
│   │   │   │   ├── EnsureUserIsActive.php
│   │   │   │   ├── EnsureUserRole.php
│   │   │   │   └── EnsureTechnicianVerified.php  # Blocks unverified technicians from parts requests
│   │   │   └── Requests/
│   │   │       ├── Auth/                         # Login, SendOtp, VerifyOtp, RegisterTechnician
│   │   │       ├── Technician/                   # UploadTechnicianDocument
│   │   │       └── Admin/                        # UpdateSettings, ReviewTechnicianDocument, UpdateTechnicianStatus
│   │   ├── Models/
│   │   │   ├── User.php
│   │   │   ├── OtpVerification.php
│   │   │   ├── TechnicianProfile.php
│   │   │   ├── TechnicianDocument.php
│   │   │   ├── TechnicianVerification.php
│   │   │   ├── AppNotification.php
│   │   │   ├── AuditLog.php
│   │   │   └── Setting.php
│   │   ├── Policies/
│   │   │   ├── TechnicianPolicy.php              # Document & profile authorization
│   │   │   ├── SettingPolicy.php
│   │   │   └── AuditLogPolicy.php
│   │   ├── Providers/AppServiceProvider.php      # Gate::policy() registrations
│   │   └── Services/
│   │       ├── AuditLogger.php
│   │       ├── NotificationService.php
│   │       ├── SmsOtpService.php                 # CSPRNG OTP, hashing, cooldown, HTTP / local_test / disabled
│   │       └── DocumentStorageService.php        # Private UUID storage, MIME/ext checks, nosniff streaming
│   ├── database/
│   │   ├── migrations/                           # 15 migrations (46 InnoDB tables in MySQL)
│   │   └── seeders/DatabaseSeeder.php            # Super Admin + settings + reference data only
│   └── tests/Feature/
│       ├── Phase1AuthAndRbacTest.php             # 8 tests
│       └── Phase2TechnicianVerificationTest.php  # 6 comprehensive Phase 2 tests
└── frontend/                                     # React 19 + Vite 8 + TypeScript 7 + Tailwind v4
    ├── vite.config.ts                            # Tailwind v4 plugin & /api dev proxy
    └── src/
        ├── App.tsx                               # Router & role-protected routes
        ├── index.css                             # Design tokens (Midnight Petrol, Emerald, Mint, Champagne, Ivory)
        ├── types/index.ts                        # Shared API & Phase 2 interfaces
        ├── config/navigation.ts                  # All 28 Super Admin modules & Technician nav
        ├── context/AuthContext.tsx               # Sanctum auth session state
        ├── lib/
        │   ├── api.ts                            # Axios instance + Bearer token + 401 handler
        │   └── utils.ts                          # Formatting & API error extraction
        ├── components/
        │   ├── camera/LiveCameraCapture.tsx      # Reusable multi-camera getUserMedia capture modal
        │   ├── documents/DocumentPreviewModal.tsx# Authenticated private blob viewer/downloader
        │   ├── layout/                           # AppLayout, BrandLogo
        │   ├── routing/ProtectedRoute.tsx
        │   └── ui/                               # Button, Card, Input, Select, Textarea, Badge, Modal, ConfirmDialog, DataTable, FileUpload, Alert, EmptyState, Toast
        └── pages/
            ├── LoginPage.tsx
            ├── TechnicianRegisterPage.tsx        # 4-step OTP + form + camera/document upload wizard
            ├── TechnicianVerificationPage.tsx    # Status banner, checklist, re-upload, history
            ├── TechnicianDashboardPage.tsx
            ├── AdminDashboardPage.tsx            # 12 live KPIs + Recharts + recent audit logs
            ├── AdminTechniciansPage.tsx          # Search, status tabs, queue, pagination
            ├── AdminTechnicianDetailPage.tsx     # Review console, document preview, lifecycle modals
            ├── AuditLogsPage.tsx
            ├── SettingsPage.tsx
            ├── NotificationsPage.tsx
            ├── DesignSystemPage.tsx
            └── ModulePlaceholderPage.tsx         # Live DB table readiness cards for Phases 3–7
```
