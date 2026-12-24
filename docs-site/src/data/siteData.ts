export interface NavRoute {
  label: string;
  path: string;
  shortDesc: string;
  iconKey: string;
  group: string;
  badge?: string;
}

export const SIDEBAR_GROUPS: { label: string; items: NavRoute[] }[] = [
  {
    label: 'Start Here',
    items: [
      { label: 'Home / Overview', path: '/', shortDesc: 'Interactive portal home & metrics', iconKey: 'home', group: 'Start Here' },
      { label: 'Project Overview', path: '/overview', shortDesc: 'Vision, scope, stakeholders & factsheet', iconKey: 'compass', group: 'Start Here' },
      { label: 'Project Architecture', path: '/architecture', shortDesc: 'Interactive system architecture & storage', iconKey: 'layers', group: 'Start Here' },
    ],
  },
  {
    label: 'Platform Design',
    items: [
      { label: 'User Roles', path: '/roles', shortDesc: 'RBAC, permissions & vendor restriction', iconKey: 'shield', group: 'Platform Design' },
      { label: 'Modules', path: '/modules', shortDesc: 'All 19 implemented modules', iconKey: 'boxes', group: 'Platform Design', badge: '19' },
      { label: 'Workflows', path: '/workflows', shortDesc: '12 interactive business flowcharts', iconKey: 'gitBranch', group: 'Platform Design', badge: '12' },
    ],
  },
  {
    label: 'Technical Reference',
    items: [
      { label: 'Database', path: '/database', shortDesc: '45 tables, ER explorer & migrations', iconKey: 'database', group: 'Technical Reference', badge: '45' },
      { label: 'API Reference', path: '/api', shortDesc: '27 controllers & searchable endpoints', iconKey: 'code', group: 'Technical Reference' },
      { label: 'UI Screens', path: '/ui-screens', shortDesc: '37 frontend pages & components', iconKey: 'monitor', group: 'Technical Reference', badge: '37' },
    ],
  },
  {
    label: 'Quality & Operations',
    items: [
      { label: 'Testing', path: '/testing', shortDesc: '34 tests & 17-item Defect Register', iconKey: 'checkCircle', group: 'Quality & Operations' },
      { label: 'Deployment', path: '/deployment', shortDesc: 'Setup, .env, seeding & production', iconKey: 'rocket', group: 'Quality & Operations' },
      { label: 'Future Enhancements', path: '/enhancements', shortDesc: 'Fixes vs recommendations roadmap', iconKey: 'sparkles', group: 'Quality & Operations' },
      { label: 'Documentation Library', path: '/library', shortDesc: 'All 14 source volumes reader', iconKey: 'bookOpen', group: 'Quality & Operations', badge: '14' },
    ],
  },
];

export const FLAT_ROUTES: NavRoute[] = SIDEBAR_GROUPS.flatMap((g) => g.items);

export const HERO_STATS = [
  { label: 'Doc Volumes', value: 14, suffix: '', detail: 'Complete specs (01–14)' },
  { label: 'Modules', value: 19, suffix: '', detail: 'End-to-end implemented' },
  { label: 'DB Tables', value: 45, suffix: '', detail: '643 columns across 20 migrations' },
  { label: 'API Controllers', value: 27, suffix: '', detail: 'Laravel 12 Sanctum REST V1' },
  { label: 'UI Pages', value: 37, suffix: '', detail: '34 routed • 3 orphaned' },
  { label: 'PHPUnit Tests', value: 34, suffix: '', detail: '33 Feature • 1 Unit' },
];

export const TECH_STACK = {
  backend: [
    { name: 'Laravel 12', version: '^12.0', role: 'REST API, ORM, Queues, Mail, Validation' },
    { name: 'PHP', version: '^8.2', role: 'Server runtime (CLI verified: 8.2.12)' },
    { name: 'Laravel Sanctum', version: '^4.0', role: 'Bearer Personal Access Tokens & abilities' },
    { name: 'laravel-dompdf', version: '^3.1', role: 'A4 PROFORMA & FINAL TAX INVOICE PDFs' },
    { name: 'PhpSpreadsheet', version: '^5.13', role: 'Excel/CSV bulk parts template & import' },
    { name: 'PHPUnit 11', version: '^11.5.3', role: 'Automated Feature & Unit test suite' },
  ],
  frontend: [
    { name: 'React 19', version: '19.3.1', role: 'Component-driven SPA interface' },
    { name: 'TypeScript', version: '~7.1.2', role: 'Strict static typing (project refs)' },
    { name: 'Vite 8', version: '8.4.5', role: 'Dev server, HMR, /api proxy & bundling' },
    { name: 'Tailwind CSS v4', version: '4.3.5', role: '@theme tokens & utility-first styling' },
    { name: 'Framer Motion & GSAP', version: '15.0 / 3.15', role: 'Scroll reveals, pins, 3D flips & transitions' },
    { name: 'Leaflet + Recharts', version: '1.9.4 / 3.11', role: 'OSM map pin picker & dashboard charts' },
    { name: 'Axios + RHF + Zod', version: '1.23 / 7.94 / 4.6', role: 'Interceptors, form state & schema validation' },
    { name: 'Lucide React', version: '1.96.0', role: 'Consistent enterprise UI iconography' },
  ],
};

export interface ArchNode {
  id: string;
  title: string;
  subtitle: string;
  tier: 'client' | 'edge' | 'api' | 'core' | 'data' | 'external';
  tech: string;
  summary: string;
  details: string[];
  color: string;
}

export const ARCHITECTURE_NODES: ArchNode[] = [
  {
    id: 'spa',
    title: 'React 19 + Vite 8 SPA',
    subtitle: 'Port 5173 • 37 Pages (34 Routed)',
    tier: 'client',
    tech: 'React 19, TypeScript, Tailwind v4, Axios, RHF + Zod',
    summary: 'Role-gated single-page application for Public Visitors, Technicians, and Super Admin. Stores Sanctum token in localStorage and streams private media exclusively via authenticated blobs.',
    details: [
      'Providers: BrowserRouter → ToastProvider → ThemeProvider → AuthProvider',
      'Axios attaches Authorization: Bearer <token> & clears session on 401',
      'ProtectedRoute enforces SUPER_ADMIN vs TECHNICIAN route segregation',
      'LiveCameraCapture requires HTTPS or http://localhost secure context',
    ],
    color: '#147D72',
  },
  {
    id: 'proxy',
    title: 'Vite Dev Proxy / Reverse Proxy',
    subtitle: '/api/v1/* → http://127.0.0.1:8000',
    tier: 'edge',
    tech: 'Vite Proxy (dev) / Nginx or Apache (prod)',
    summary: 'Forwards API calls cleanly from the SPA origin to the Laravel backend, eliminating local CORS issues while keeping CORS_ALLOWED_ORIGINS strictly configured.',
    details: [
      'Configured in frontend/vite.config.ts (changeOrigin: true)',
      'Production requires HTTPS + client_max_body_size >= 55M for 50 MB videos',
    ],
    color: '#35B7A1',
  },
  {
    id: 'middleware',
    title: 'Middleware & Exception Pipeline',
    subtitle: 'Sanctum • active • role • verified.technician',
    tier: 'api',
    tech: 'bootstrap/app.php & App\\Http\\Middleware\\*',
    summary: 'Every protected API request passes through token validation, active/login-allowed check, strict role RBAC (blocking VENDOR), rate limiting, and KYC verification gating.',
    details: [
      'Rate Limits: 300/min auth user; 240/min local / 120/min prod guest',
      'active: deletes Sanctum token & returns 403 if inactive or VENDOR',
      'role: strictly blocks UserRole::VENDOR (403) and wrong roles',
      'verified.technician: enforces verification_status === VERIFIED',
      'Unified JSON error envelope for 401, 403, 404, 422, 429',
    ],
    color: '#102A35',
  },
  {
    id: 'controllers',
    title: '27 API V1 Controllers',
    subtitle: 'FormRequests • Policies • Audit Logs',
    tier: 'core',
    tech: 'App\\Http\\Controllers\\Api\\V1\\*',
    summary: 'Thin HTTP orchestration layer across auth, OTP, KYC, suppliers, universal categories, SPHERE PARTS, Excel import, dual inventory, requests, quotations, procurement, orders, payments, invoices, fulfilment, disputes, reports & profile.',
    details: [
      '8 FormRequest classes + inline controller validation rules',
      '4 Policies registered (TechnicianPolicy::viewDocument actively invoked)',
      '1 Artisan CLI command: php artisan admin:create --must-change',
    ],
    color: '#147D72',
  },
  {
    id: 'services',
    title: '7 Domain Services',
    subtitle: 'Business Rules & Safe Isolation',
    tier: 'core',
    tech: 'App\\Services\\*',
    summary: 'Core transactional business logic encapsulated in reusable services ensuring data integrity, security, and idempotency.',
    details: [
      'StockService: row-locked OUR_STOCK / SUPPLIER_STOCK + stock_movements',
      'InvoiceService: idempotent PROFORMA & locked FINAL TAX INVOICE PDFs',
      'DocumentStorageService: SHA-256 hashed KYC uploads + safe streaming',
      'PrivateMediaService: image/video/doc/all modes + 24 blocked extensions',
      'SmsOtpService: REQUIRED / LOCAL_DEV_OTP / DEFERRED / BLOCKED modes',
      'NotificationService: 30s dedupe + 20 EMAIL_EVENTS + error redaction',
      'AuditLogger: immutable action/module/entity/IP/metadata logging',
    ],
    color: '#0F665D',
  },
  {
    id: 'db',
    title: 'Relational Database',
    subtitle: 'SQLite (local) / MySQL 8 InnoDB (prod)',
    tier: 'data',
    tech: '45 Tables • 37 Eloquent Models • 20 Migrations',
    summary: 'Normalized relational schema with SoftDeletes on 14 core entities and VARCHAR status columns enforced by PHP Enums. Local database.sqlite currently has 18/20 migrations applied (M19 & M20 pending).',
    details: [
      'Unique constraints: email, mobile, order_number, invoice(order_id, type), payments(method, ref)',
      'Dual stock strictly segregated: warehouse_stock vs vendor_stock',
      'MySQL forces ENGINE=InnoDB utf8mb4_unicode_ci in config/database.php',
    ],
    color: '#102A35',
  },
  {
    id: 'storage',
    title: 'Private File Storage',
    subtitle: 'storage/app/private/documents/',
    tier: 'data',
    tech: 'Laravel local private disk (serve: false)',
    summary: 'Stores KYC docs, live selfies, supplier proofs, part images, request/quote photos, payment screenshots, packing/delivery videos (<= 50 MB), dispute files, avatars, and PDFs. Never symlinked publicly.',
    details: [
      '24 dangerous extensions blocked (.php, .svg, .js, .exe, .html, etc.)',
      'Streams set X-Content-Type-Options: nosniff & Cache-Control: private, no-store',
      'Gap: no streaming endpoint yet for vendor payment receipts or dispute evidence',
    ],
    color: '#D9B77E',
  },
  {
    id: 'integrations',
    title: 'External & Engine Integrations',
    subtitle: 'DomPDF • SMTP • SMS OTP • OSM',
    tier: 'external',
    tech: 'DomPDF, Laravel Mail, HTTP SMS, OpenStreetMap/Nominatim',
    summary: 'Pluggable adapters for PDF invoice rendering, branded HTML email delivery, mobile OTP dispatch, and client-side workshop geolocation.',
    details: [
      'DomPDF renders resources/views/pdf/invoice.blade.php (A4 portrait)',
      'SMTP Mailer with PartsphereNotificationMail (graceful failure tracking)',
      'Optional HTTP SMS gateway (Bearer API key, 10s timeout)',
      'OpenStreetMap tiles + Nominatim India-scoped geocoding in LocationPicker',
    ],
    color: '#35B7A1',
  },
];

export const STORAGE_DIRS = [
  { path: 'technicians/{profileId}/', service: 'DocumentStorageService', types: 'JPG/PNG/WEBP (+ PDF for card/ID/addr)', max: '5 MB', status: 'Streamed' },
  { path: 'vendors/{vendorId}/', service: 'PrivateMediaService', types: 'JPG/PNG/WEBP/PDF', max: '5 MB', status: 'Streamed' },
  { path: 'sphere-parts/', service: 'PrivateMediaService', types: 'JPG/PNG/WEBP (1–10 imgs)', max: '5 MB', status: 'Streamed' },
  { path: 'parts/', service: 'PrivateMediaService (legacy)', types: 'JPG/PNG/WEBP', max: '5 MB', status: 'Streamed' },
  { path: 'requests/{requestId}/', service: 'PrivateMediaService', types: 'JPG/PNG/WEBP', max: '5 MB', status: 'Streamed' },
  { path: 'quotations/{quotationId}/', service: 'PrivateMediaService', types: 'JPG/PNG/WEBP', max: '5 MB', status: 'Streamed' },
  { path: 'procurement/{poId}/', service: 'PrivateMediaService', types: 'JPG/PNG/WEBP/PDF', max: '5 MB', status: 'No stream API (Gap)' },
  { path: 'payments/{orderId}/', service: 'PrivateMediaService', types: 'JPG/PNG/WEBP/PDF', max: '5 MB', status: 'Streamed' },
  { path: 'invoices/{PROFORMA|FINAL}/', service: 'InvoiceService (DomPDF)', types: 'Generated A4 PDF', max: 'Auto', status: 'Streamed' },
  { path: 'packing/{orderId}/', service: 'PrivateMediaService', types: 'Image / MP4 / WEBM / MOV', max: '50 MB', status: 'Streamed' },
  { path: 'delivery/{orderId}/', service: 'PrivateMediaService', types: 'Image / MP4 / WEBM / MOV', max: '50 MB', status: 'Streamed' },
  { path: 'disputes/{orderId}/', service: 'PrivateMediaService', types: 'Doc + Video', max: '20 MB', status: 'No stream API (Gap)' },
  { path: 'avatars/{userId}/', service: 'PrivateMediaService', types: 'JPG/PNG/WEBP', max: '3 MB', status: 'Streamed' },
];

export interface WorkflowStep {
  id: string;
  title: string;
  actor: 'Public' | 'Technician' | 'Super Admin' | 'System';
  summary: string;
  details: string;
  api?: string;
  tables?: string[];
  statusChange?: string;
}

export interface WorkflowDef {
  id: string;
  title: string;
  category: string;
  description: string;
  steps: WorkflowStep[];
}

export const WORKFLOWS: WorkflowDef[] = [
  {
    id: 'complete-business',
    title: 'Complete End-to-End Business Flow',
    category: 'Master Lifecycle',
    description: 'Full 10-stage PARTSPHERE lifecycle connecting onboarding, sourcing, procurement, invoicing, fulfilment, and dispute handling.',
    steps: [
      { id: 'cb1', title: 'Register / Apply', actor: 'Public', summary: 'Technicians register (4-step wizard); suppliers apply (3 fields, no login).', details: 'Creates users + technician_profiles (PENDING) or vendors (PENDING, application_source=SELF_REGISTRATION).', api: 'POST /auth/register-technician | /suppliers/register', tables: ['users', 'technician_profiles', 'vendors'] },
      { id: 'cb2', title: 'KYC & Supplier Verification', actor: 'Super Admin', summary: 'Approve 5 KYC docs (incl. camera selfie) and verify suppliers.', details: 'Unlocks verified.technician gate for sourcing. Verified suppliers become eligible for SUPPLIER_STOCK & POs.', api: 'POST /admin/technicians/{id}/status | /admin/vendors/{id}/verify-details', tables: ['technician_documents', 'technician_verifications', 'vendors'], statusChange: 'PENDING → VERIFIED' },
      { id: 'cb3', title: 'Submit Parts Request', actor: 'Technician', summary: 'Request 1–25 universal or automotive items with photos.', details: 'Generates PR-YYYYMMDD-XXXXX and notifies Super Admins via in-app + HTML email.', api: 'POST /technician/parts-requests', tables: ['parts_requests', 'parts_request_items'], statusChange: 'SUBMITTED' },
      { id: 'cb4', title: 'Source & Optional PO', actor: 'Super Admin', summary: 'Check stock hints; optionally issue PO to verified supplier.', details: 'Purchase orders add accepted goods into warehouse_stock via receiveAndInspect().', api: 'GET /admin/parts-requests/{id} | POST /admin/procurement', tables: ['purchase_orders', 'warehouse_stock', 'stock_movements'] },
      { id: 'cb5', title: 'Quotation & Response', actor: 'Super Admin', summary: 'Issue GST quotation with courier & discount; tech accepts/revises.', details: 'Creates QT-YYYYMMDD-R{n}-XXXX. Technician ACCEPT triggers order + stock reservation + Proforma Invoice.', api: 'POST /admin/quotations | POST /technician/quotations/{id}/respond', tables: ['quotations', 'quotation_items'], statusChange: 'SENT → ACCEPTED' },
      { id: 'cb6', title: 'Order & Proforma Invoice', actor: 'System', summary: 'Order confirmed; OUR_STOCK reserved or SUPPLIER_STOCK deducted.', details: 'Transactional lockForUpdate() creates ORD-YYYYMMDD-XXXXX and renders PS-PI-... PDF (UNPAID, unlocked).', api: 'Internal (InvoiceService + StockService)', tables: ['orders', 'order_items', 'invoices', 'invoice_items'], statusChange: 'PAYMENT_PENDING' },
      { id: 'cb7', title: 'Offline Payment & Verify', actor: 'Super Admin', summary: 'Technician submits ref + screenshot; admin verifies bank statement.', details: 'Never auto-verified. Manual verify generates locked FINAL TAX INVOICE (PS-INV-..., PAID).', api: 'POST /technician/orders/{id}/payments | POST /admin/payments/{id}/verify', tables: ['payments', 'payment_verifications', 'invoices'], statusChange: 'PAYMENT_VERIFICATION → PAYMENT_VERIFIED' },
      { id: 'cb8', title: 'Packing & Dispatch', actor: 'Super Admin', summary: 'Upload packing media (<= 50 MB) and dispatch with courier tracking.', details: 'Deducts reserved OUR_STOCK (skips SUPPLIER_STOCK already deducted). Creates shipment & notifies tech.', api: 'POST /admin/orders/{id}/packing-evidence | /dispatch', tables: ['packing_evidence', 'shipments', 'stock_movements'], statusChange: 'PACKING → DISPATCHED' },
      { id: 'cb9', title: 'Delivery & Unboxing', actor: 'Technician', summary: 'Upload unboxing video/photos and confirm quantity & condition.', details: 'Requires >= 1 delivery_evidence row and accepted quantity_ok & condition_ok.', api: 'POST /technician/orders/{id}/delivery-evidence | /confirm-delivery', tables: ['delivery_evidence', 'shipments', 'orders'], statusChange: 'COMPLETED' },
      { id: 'cb10', title: 'Dispute Resolution', actor: 'Super Admin', summary: 'Optional claim path for wrong, damaged, or missing parts.', details: 'Sets order to DISPUTED. Note: resolveDispute() currently does not auto-update parent order status.', api: 'POST /technician/orders/{id}/disputes | /admin/disputes/{id}/resolve', tables: ['disputes', 'orders'], statusChange: 'OPEN → RESOLVED_*' },
    ],
  },
  {
    id: 'tech-kyc',
    title: 'Technician Registration & KYC',
    category: 'Onboarding',
    description: '4-step wizard with optional policy-driven OTP, Leaflet map coordinates, 5 mandatory documents, and camera-only selfie verification.',
    steps: [
      { id: 'tk1', title: 'Fetch OTP Policy', actor: 'System', summary: 'Check REQUIRED, LOCAL_DEV_OTP, DEFERRED, or BLOCKED mode.', details: 'Controls whether Step 1 demands a verified 6-digit OTP token before continuing.', api: 'GET /api/v1/auth/registration-config' },
      { id: 'tk2', title: 'Verify Mobile OTP', actor: 'Public', summary: 'Send & verify 6-digit hashed OTP (if required).', details: '5-min expiry, max 5 attempts, cooldown (15s local / 60s default). Returns 64-char verification token.', api: 'POST /otp/send | /otp/verify', tables: ['otp_verifications'] },
      { id: 'tk3', title: 'Create Profile + Map Pin', actor: 'Public', summary: 'Submit workshop details, GSTIN, password & optional Leaflet coords.', details: 'Creates User (TECHNICIAN), TechnicianProfile (PENDING), Sanctum token, and sends welcome email.', api: 'POST /auth/register-technician', tables: ['users', 'technician_profiles', 'technician_verifications'], statusChange: 'PENDING' },
      { id: 'tk4', title: 'Upload 5 Mandatory Docs', actor: 'Technician', summary: 'WORKSHOP_FRONT, VISITING_CARD, IDENTITY_PROOF, ADDRESS_PROOF, LIVE_SELFIE.', details: 'LIVE_SELFIE strictly enforces capture_source=CAMERA. SHA-256 hash stored privately.', api: 'POST /technician/documents', tables: ['technician_documents'] },
      { id: 'tk5', title: 'Submit Dossier', actor: 'Technician', summary: 'Locks editing and enters Super Admin verification queue.', details: 'Verifies all 5 distinct DocumentType values are uploaded before shifting state.', api: 'POST /technician/verification/submit', tables: ['technician_profiles', 'technician_verifications'], statusChange: 'UNDER_REVIEW' },
      { id: 'tk6', title: 'Admin Decision', actor: 'Super Admin', summary: 'Review docs and transition to VERIFIED / MORE_INFO / REJECTED / SUSPENDED.', details: 'Known bug: VERIFIED also sends a 72h activation email even for self-registered users who already have passwords.', api: 'POST /admin/technicians/{id}/status', tables: ['technician_profiles', 'notifications', 'audit_logs'], statusChange: 'VERIFIED' },
    ],
  },
  {
    id: 'supplier-verification',
    title: 'Supplier Verification (No Login)',
    category: 'Onboarding',
    description: 'External suppliers apply publicly or are added by Super Admin — zero User accounts are ever created.',
    steps: [
      { id: 'sv1', title: 'Self-Apply or Admin Add', actor: 'Public', summary: 'Public 3-field intake (SUP-YYYY-XXXXX, PENDING) or Admin add (VERIFIED).', details: 'Strictly writes to vendors table only; zero rows in users table.', api: 'POST /suppliers/register | POST /admin/vendors', tables: ['vendors'], statusChange: 'PENDING / VERIFIED' },
      { id: 'sv2', title: 'Physical Visit Checklist', actor: 'Super Admin', summary: 'Optional 4-point inspection (identity, shop, parts, part numbers).', details: 'Note: APPROVED/REJECTED visit outcome updates vendor status directly, bypassing transition matrix.', api: 'POST /admin/vendors/{id}/visits', tables: ['vendor_visits'] },
      { id: 'sv3', title: 'Upload Vendor Docs', actor: 'Super Admin', summary: 'Attach identity, shop photo, GST certificate, or business card.', details: 'Stored privately under vendors/{id}/ with 5 MB limit.', api: 'POST /admin/vendors/{id}/documents', tables: ['vendor_documents'] },
      { id: 'sv4', title: 'Verify / Reject Decision', actor: 'Super Admin', summary: 'Confirm address, shop toggle, proof uploads & email notification.', details: 'Verified suppliers become selectable for SUPPLIER_STOCK parts and Purchase Orders.', api: 'POST /admin/vendors/{id}/verify-details', tables: ['vendors', 'vendor_documents', 'notifications'], statusChange: 'VERIFIED / REJECTED' },
    ],
  },
  {
    id: 'parts-request',
    title: 'Parts Request Workflow',
    category: 'Sourcing',
    description: 'Verified technicians submit 1–25 multi-item requests across universal industries with reference/damage photos.',
    steps: [
      { id: 'pr1', title: 'Gate Check', actor: 'System', summary: 'verified.technician middleware blocks unverified users (403).', details: 'Only VERIFIED technicians can create or list parts requests.', api: 'verified.technician middleware' },
      { id: 'pr2', title: 'Create Multi-Item Request', actor: 'Technician', summary: 'Pick catalogue parts or enter manual items with category/urgency.', details: 'Creates PR-YYYYMMDD-XXXXX and items (is_manual_part flag). Notifies Super Admins.', api: 'POST /technician/parts-requests', tables: ['parts_requests', 'parts_request_items'], statusChange: 'SUBMITTED' },
      { id: 'pr3', title: 'Upload Item Photos', actor: 'Technician', summary: 'Attach damaged_part, part_label, or reference_image (<= 5 MB).', details: 'Uploaded sequentially after request creation in the current frontend.', api: 'POST /technician/parts-requests/{pr}/items/{item}/photo', tables: ['parts_request_items'] },
      { id: 'pr4', title: 'Admin Match & Stock Hints', actor: 'Super Admin', summary: 'Inspect warehouse + verified vendor stock hints and match catalogue part.', details: 'Can update status across 8 states before issuing quotation.', api: 'GET /admin/parts-requests/{id} | POST .../match-part', tables: ['parts_requests', 'warehouse_stock', 'vendor_stock'] },
    ],
  },
  {
    id: 'quotation-revision',
    title: 'Quotation & Revision Workflow',
    category: 'Sourcing',
    description: 'GST-itemized quotations supporting negotiation through revision chains (R1, R2, ...).',
    steps: [
      { id: 'qr1', title: 'Build Quote', actor: 'Super Admin', summary: 'Add unit prices, GST rates, courier charges, discount & validity.', details: 'Per line: base + gst. grand_total = max(0, subtotal + gst + courier - discount).', api: 'POST /admin/quotations', tables: ['quotations', 'quotation_items'], statusChange: 'SENT / DRAFT' },
      { id: 'qr2', title: 'Optional Actual Part Photo', actor: 'Super Admin', summary: 'Attach actual stock photos for quoted items.', details: 'Streamed via shared auth endpoint (note: drafts not blocked on stream).', api: 'POST /admin/quotations/{q}/items/{item}/photo', tables: ['quotation_items'] },
      { id: 'qr3', title: 'Technician Reviews', actor: 'Technician', summary: 'Views non-draft quotes and chooses ACCEPT, DECLINE, or REQUEST_REVISION.', details: 'DECLINE marks both quote & request DECLINED. REQUEST_REVISION alerts Super Admin.', api: 'POST /technician/quotations/{id}/respond', tables: ['quotations', 'notifications'], statusChange: 'REVISION_REQUESTED' },
      { id: 'qr4', title: 'Issue Revision', actor: 'Super Admin', summary: 'Create R{n+1} linked via parent_quotation_id.', details: 'Marks parent REVISED. Defect DEF-02: prevent accepting superseded REVISED quotes.', api: 'POST /admin/quotations', tables: ['quotations'], statusChange: 'REVISED → SENT' },
    ],
  },
  {
    id: 'procurement',
    title: 'Procurement (PO) Workflow',
    category: 'Inventory & Supply',
    description: 'Issue Purchase Orders to verified suppliers, record outgoing payments, and inspect received stock into warehouse.',
    steps: [
      { id: 'po1', title: 'Create PO', actor: 'Super Admin', summary: 'Create PO-YYYYMMDD-XXXX strictly for a VERIFIED vendor.', details: 'Calculates subtotal, GST, and total_amount. Initial status: REQUESTED.', api: 'POST /admin/procurement', tables: ['purchase_orders', 'purchase_order_items'], statusChange: 'REQUESTED' },
      { id: 'po2', title: 'Record Vendor Payment', actor: 'Super Admin', summary: 'Log UPI / Bank Transfer / Cash payment + optional receipt.', details: 'Moves REQUESTED/VENDOR_CONTACTED → PURCHASED. Note: no stream API for receipt yet.', api: 'POST /admin/procurement/{po}/payments', tables: ['vendor_payments', 'purchase_orders'], statusChange: 'PURCHASED' },
      { id: 'po3', title: 'Receive & Inspect', actor: 'Super Admin', summary: 'Enter received_quantity & accepted_quantity (accepted <= received).', details: 'Adds delta accepted units to warehouse_stock with weighted average cost & PURCHASE_RECEIPT ledger entry.', api: 'POST /admin/procurement/{po}/inspect', tables: ['purchase_order_items', 'warehouse_stock', 'stock_movements'], statusChange: 'INSPECTED (Terminal)' },
    ],
  },
  {
    id: 'order-confirmation',
    title: 'Order Confirmation Workflow',
    category: 'Order-to-Cash',
    description: 'Atomic conversion of an accepted quotation into a confirmed order with stock reservation/deduction.',
    steps: [
      { id: 'oc1', title: 'Lock Quotation', actor: 'System', summary: 'lockForUpdate() prevents duplicate order creation.', details: 'Checks expiry (valid_until) and existing order for quotation_id (409 on dup).', tables: ['quotations'] },
      { id: 'oc2', title: 'Create Order', actor: 'System', summary: 'Generate ORD-YYYYMMDD-XXXXX with snapshotted totals & delivery address.', details: 'Initial status set to PAYMENT_PENDING.', tables: ['orders', 'order_items'], statusChange: 'PAYMENT_PENDING' },
      { id: 'oc3', title: 'Stock Action by Source', actor: 'System', summary: 'OUR_STOCK reserved; SUPPLIER_STOCK deducted immediately.', details: 'Calls StockService::reserveForOrder() or adjustSupplierStock(-qty) + syncPartStockStatus().', tables: ['warehouse_stock', 'vendor_stock', 'stock_movements'] },
      { id: 'oc4', title: 'Issue Proforma Invoice', actor: 'System', summary: 'Auto-generate PS-PI-... PDF (UNPAID, unlocked).', details: 'Notifies both Super Admin and Technician.', tables: ['invoices', 'invoice_items', 'notifications'] },
    ],
  },
  {
    id: 'payment-verification',
    title: 'Offline Payment Verification',
    category: 'Order-to-Cash',
    description: 'Strict human-in-the-loop verification against actual bank statements — offline payments are never auto-approved.',
    steps: [
      { id: 'pv1', title: 'Check Enabled Methods', actor: 'System', summary: 'Reads payment_upi_enabled, bank_transfer, cash from settings.', details: 'UI displays UPI, BANK_TRANSFER, CASH options.', api: 'GET /payment-methods', tables: ['settings'] },
      { id: 'pv2', title: 'Submit Payment Proof', actor: 'Technician', summary: 'Unique (method, transaction_ref), date, amount, optional screenshot.', details: 'Duplicate reference returns 409. Always saved as SUBMITTED.', api: 'POST /technician/orders/{id}/payments', tables: ['payments'], statusChange: 'PAYMENT_VERIFICATION' },
      { id: 'pv3', title: 'Admin Bank Check', actor: 'Super Admin', summary: 'Matches transaction reference against bank/UPI statement.', details: 'Requires bank_statement_reference on VERIFIED and amount >= order.grand_total.', api: 'POST /admin/payments/{id}/verify', tables: ['payment_verifications', 'payments'] },
      { id: 'pv4', title: 'Approve or Reject', actor: 'Super Admin', summary: 'VERIFIED issues locked FINAL TAX INVOICE; REJECTED reverts order.', details: 'REJECTED requires notes and sets order back to PAYMENT_PENDING.', tables: ['orders', 'invoices', 'notifications'], statusChange: 'PAYMENT_VERIFIED / PAYMENT_PENDING' },
    ],
  },
  {
    id: 'invoice-generation',
    title: 'Invoice Generation (DomPDF)',
    category: 'Order-to-Cash',
    description: 'Idempotent A4 PDF invoicing separating pre-payment Proforma Invoices from locked Final Tax Invoices.',
    steps: [
      { id: 'ig1', title: 'Idempotency Check', actor: 'System', summary: 'Unique (order_id, invoice_type) returns existing record if present.', details: 'Prevents duplicate Proforma or Final invoices for the same order.', tables: ['invoices'] },
      { id: 'ig2', title: 'Snapshot Company & Buyer', actor: 'System', summary: 'Freezes JSON company_snapshot and buyer_snapshot + HSN codes.', details: 'Historical invoices remain accurate even if settings or profiles later change.', tables: ['invoices', 'invoice_items', 'settings'] },
      { id: 'ig3', title: 'Render A4 PDF', actor: 'System', summary: 'DomPDF renders resources/views/pdf/invoice.blade.php privately.', details: 'Saved at storage/app/private/documents/invoices/{TYPE}/{number}.pdf. FINAL is PAID & is_locked=true.', api: 'GET /invoices/{id}/pdf' },
    ],
  },
  {
    id: 'packing-dispatch',
    title: 'Packing & Dispatch Workflow',
    category: 'Fulfilment',
    description: 'Pre-dispatch photographic/video evidence followed by courier dispatch and warehouse stock deduction.',
    steps: [
      { id: 'pd1', title: 'Upload Packing Evidence', actor: 'Super Admin', summary: 'ACTUAL_PART_PHOTO, PACKAGE_PHOTO, or PACKING_VIDEO (<= 50 MB).', details: 'Stores privately & transitions order from PAYMENT_VERIFIED → PACKING.', api: 'POST /admin/orders/{id}/packing-evidence', tables: ['packing_evidence', 'orders'], statusChange: 'PACKING' },
      { id: 'pd2', title: 'Enter Courier Details', actor: 'Super Admin', summary: 'Courier company, tracking number, dispatch & estimated delivery dates.', details: 'Creates Shipment (DISPATCHED) and links unlinked packing evidence rows.', api: 'POST /admin/orders/{id}/dispatch', tables: ['shipments'] },
      { id: 'pd3', title: 'Deduct Reserved Stock', actor: 'System', summary: 'Decrements warehouse on_hand & reserved; skips SUPPLIER_STOCK.', details: 'Logs DISPATCH movement and updates part stock_status. Notifies technician.', tables: ['warehouse_stock', 'stock_movements', 'notifications'], statusChange: 'DISPATCHED' },
    ],
  },
  {
    id: 'delivery-confirmation',
    title: 'Delivery & Unboxing Confirmation',
    category: 'Fulfilment',
    description: 'Recipient uploads unboxing video/photo evidence and formally confirms receipt to complete the order.',
    steps: [
      { id: 'dc1', title: 'Upload Unboxing Proof', actor: 'Technician', summary: 'UNBOXING_VIDEO (<= 50 MB), RECEIVED_PART_PHOTO, or PACKAGE_CONDITION_PHOTO.', details: 'Stored privately under delivery/{order_id}/.', api: 'POST /technician/orders/{id}/delivery-evidence', tables: ['delivery_evidence'] },
      { id: 'dc2', title: 'Confirm Quantity & Condition', actor: 'Technician', summary: 'Requires >= 1 evidence row and accepted quantity_ok & condition_ok.', details: 'Marks evidence confirmed, shipment DELIVERED, order COMPLETED, notifies Super Admins.', api: 'POST /technician/orders/{id}/confirm-delivery', tables: ['delivery_evidence', 'shipments', 'orders', 'notifications'], statusChange: 'COMPLETED' },
    ],
  },
  {
    id: 'dispute-resolution',
    title: 'Dispute Resolution Workflow',
    category: 'Post-Delivery',
    description: 'Formal discrepancy claim intake and resolution tracking for wrong, damaged, or missing parts.',
    steps: [
      { id: 'dr1', title: 'Open Discrepancy Claim', actor: 'Technician', summary: 'Pick reason, enter description (>= 10 chars), optional 20 MB file.', details: 'Generates DSP-YYYYMMDD-XXXX (OPEN), sets order to DISPUTED, alerts Super Admins.', api: 'POST /technician/orders/{id}/disputes', tables: ['disputes', 'orders', 'notifications'], statusChange: 'OPEN / DISPUTED' },
      { id: 'dr2', title: 'Admin Investigation', actor: 'Super Admin', summary: 'Transition to UNDER_REVIEW or EVIDENCE_REQUESTED.', details: 'Note: Dispute evidence currently has no streaming API endpoint (gap).', api: 'POST /admin/disputes/{id}/resolve', tables: ['disputes'], statusChange: 'UNDER_REVIEW' },
      { id: 'dr3', title: 'Resolution Decision', actor: 'Super Admin', summary: 'RESOLVED_REPLACEMENT, RESOLVED_REFUND, REJECTED, or CLOSED + notes.', details: 'Sets resolved_at & notifies technician. Note: parent order status not updated automatically.', api: 'POST /admin/disputes/{id}/resolve', tables: ['disputes', 'notifications'], statusChange: 'RESOLVED_*' },
    ],
  },
];

export const TEST_SUITES = [
  { file: 'EndToEndBusinessFlowTest.php', type: 'Feature', count: 1, methods: ['test_complete_22_step_partsphere_end_to_end_business_workflow'] },
  { file: 'Phase1AuthAndRbacTest.php', type: 'Feature', count: 8, methods: ['test_health_endpoint_reports_database_connected', 'test_all_required_normalized_tables_exist', 'test_seeder_creates_super_admin_and_reference_data_without_vendor_logins', 'test_super_admin_can_login_view_dashboard_settings_audit_logs_and_logout', 'test_vendor_role_is_strictly_blocked_from_logging_in', 'test_technician_cannot_access_admin_endpoints_and_sees_own_dashboard', 'test_invalid_credentials_return_401_and_are_audit_logged', 'test_inactive_user_cannot_authenticate'] },
  { file: 'Phase2TechnicianVerificationTest.php', type: 'Feature', count: 6, methods: ['test_otp_send_hashes_code_never_exposes_plaintext_and_enforces_cooldown', 'test_otp_rejects_expired_and_invalid_codes_and_enforces_max_attempts', 'test_otp_disabled_driver_returns_503_honestly', 'test_technician_registration_and_duplicate_mobile_email_prevention', 'test_document_upload_validation_and_private_access_control', 'test_full_admin_verification_lifecycle_and_parts_request_gate'] },
  { file: 'OtpDeferredAndEmailSystemTest.php', type: 'Feature', count: 4, methods: ['test_registration_config_and_registration_without_otp_keeps_mobile_deferred', 'test_production_blocks_unconfigured_otp_bypass', 'test_email_failure_does_not_break_notification_or_transaction', 'test_admin_mail_status_and_test_email_endpoints_hide_secrets_and_enforce_rbac'] },
  { file: 'ProfileAndSecurityTest.php', type: 'Feature', count: 4, methods: ['test_profile_update_requires_reauth_for_email_or_mobile_change', 'test_profile_photo_upload_stream_delete_and_security_validation', 'test_change_password_revokes_other_sessions_and_clears_must_change_flag', 'test_artisan_admin_create_blocks_duplicate_super_admin'] },
  { file: 'UniversalSpherePartsAndFixesTest.php', type: 'Feature', count: 5, methods: ['test_admin_can_create_edit_and_search_universal_sphere_parts_across_industries', 'test_verified_technician_can_submit_multi_item_universal_request_with_photos', 'test_vendor_self_registration_creates_pending_vendor_without_login_and_admin_can_approve_reject', 'test_live_selfie_rejects_file_upload_and_accepts_camera_capture', 'test_super_admin_email_update_persists_and_allows_relogin'] },
  { file: 'WorkflowSimplificationTest.php', type: 'Feature', count: 4, methods: ['test_category_subcategory_and_supplier_stock_and_auto_out_of_stock_rules', 'test_excel_bulk_import_template_preview_validation_and_confirm', 'test_admin_created_technician_activation_link_sets_password_and_cannot_be_reused', 'test_technician_registration_persists_map_coordinates_and_order_details_endpoint'] },
  { file: 'ExampleTest.php (Feature)', type: 'Feature', count: 1, methods: ['test_the_application_returns_a_successful_response'] },
  { file: 'ExampleTest.php (Unit)', type: 'Unit', count: 1, methods: ['test_that_true_is_true'] },
];

export const ENUMS_DATA = [
  { name: 'UserRole', values: ['SUPER_ADMIN', 'TECHNICIAN', 'VENDOR'], notes: 'canLogin() returns true for SUPER_ADMIN & TECHNICIAN, strictly false for VENDOR.' },
  { name: 'VerificationStatus', values: ['PENDING', 'UNDER_REVIEW', 'MORE_INFO_REQUIRED', 'VERIFIED', 'REJECTED', 'SUSPENDED'], notes: 'allowsDocumentUpload() = PENDING | MORE_INFO_REQUIRED; requiresReason() = REJECTED | MORE_INFO_REQUIRED | SUSPENDED.' },
  { name: 'DocumentType', values: ['WORKSHOP_FRONT', 'VISITING_CARD', 'IDENTITY_PROOF', 'ADDRESS_PROOF', 'LIVE_SELFIE'], notes: 'allowsPdf() is false for WORKSHOP_FRONT and LIVE_SELFIE (camera-only image).' },
  { name: 'DocumentReviewStatus', values: ['PENDING', 'APPROVED', 'REJECTED', 'REUPLOAD_REQUIRED'], notes: 'Used per uploaded technician KYC document.' },
];

export const ENV_VARS = [
  { group: 'App', keys: 'APP_NAME, APP_ENV, APP_KEY, APP_DEBUG, APP_URL, FRONTEND_URL', note: 'APP_ENV defaults to production if .env is missing!' },
  { group: 'Database', keys: 'DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD', note: 'Defaults to sqlite; MySQL enforces ENGINE=InnoDB.' },
  { group: 'Storage / Queue', keys: 'FILESYSTEM_DISK=private, SESSION_DRIVER=database, QUEUE_CONNECTION=database, CACHE_STORE=database', note: 'Private disk root: storage/app/private/documents.' },
  { group: 'CORS / Sanctum', keys: 'CORS_ALLOWED_ORIGINS, SANCTUM_STATEFUL_DOMAINS, SANCTUM_TOKEN_PREFIX', note: 'supports_credentials: true.' },
  { group: 'OTP SMS', keys: 'OTP_VERIFICATION_ENABLED, OTP_ALLOW_BYPASS_IN_PRODUCTION, OTP_SMS_DRIVER, OTP_ALLOW_LOCAL_TEST, OTP_EXPIRY_MINUTES, OTP_MAX_ATTEMPTS, OTP_RESEND_COOLDOWN_SECONDS, OTP_SMS_ENDPOINT, OTP_SMS_API_KEY, OTP_SMS_SENDER_ID', note: 'local_test is blocked in production automatically.' },
  { group: 'Seeder', keys: 'SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, SEED_ADMIN_MOBILE, SEED_ADMIN_PASSWORD', note: 'Used only when no SUPER_ADMIN row exists.' },
  { group: 'Mail', keys: 'MAIL_MAILER, MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_ENCRYPTION, MAIL_FROM_ADDRESS, MAIL_FROM_NAME, MAIL_QUEUE_ENABLED', note: 'MAIL_QUEUE_ENABLED=false sends synchronously.' },
  { group: 'Frontend', keys: 'VITE_API_BASE_URL', note: 'Fallback in api.ts is /api/v1.' },
];

export const ENHANCEMENTS = [
  {
    priority: 'Priority 1 — Critical Security & Bug Remediations',
    badge: 'Recommended (Not Yet Implemented)',
    items: [
      'Apply pending migrations #19 & #20 on local database.sqlite and fix M19 down() reversibility.',
      'Prevent duplicate orders on quotation revisions (block accepting superseded REVISED quotes & cross-request IDs).',
      'Neutralize CSV formula prefixes (=, +, -, @) in AdminReportController before fputcsv().',
      'Add strict per-key validation in AdminSettingController::update() & sanitize invoice prefix paths.',
      'Stop overwriting activation tokens for already-registered technicians on approval; guard AccountActivationController role/status.',
      'Add $hidden for Dispute::$evidence_paths, QuotationItem::$actual_part_photos, Part::$images/primary_photo_path.',
      'Replace LIKE "%email%" in ProfileAndSecurityController::security() with exact match.',
      'Create streaming endpoints for VendorPayment::$receipt_file_path and Dispute::$evidence_paths.',
      'Route verifyWithDetails & storeVisit through supplier transition matrix + add try/catch for MIME errors.',
      'Require 5 distinct APPROVED KYC docs before transitioning technician to VERIFIED.',
      'Enforce registration_allowed check inside OtpController::send.',
      'Configure Sanctum token expiration and consider HTTP-only cookies / CSP headers.',
    ],
  },
  {
    priority: 'Priority 2 — Functional & UX Completeness',
    badge: 'Recommended (Not Yet Implemented)',
    items: [
      'Wire UI forms for existing APIs: POST /admin/technicians, vendor edit/status/visits/docs, settings, mail diagnostics/test.',
      'Add sidebar links for /admin/quotations, /admin/payments, and /technician/quotations.',
      'Add receipt screenshot, request photo, and dispute evidence viewers; add DRAFT→SENT quotation publish flow.',
      'Support multi-item Purchase Orders in AdminProcurementPage and explicit 4-point packing checkboxes in AdminOrdersPage.',
      'Stop AdminRequestsPage from defaulting unmatched items to parts[0].id; move error alerts inside modals.',
      'Replace hardcoded Tailwind hex colors with CSS variables so runtime ThemeContext updates visually across the app.',
      'Expand AuditLogsPage module filter dropdown and add aria-label/title on icon-only buttons.',
      'Add strict PO/Request/Order/Dispute state machines and clean up 3 orphaned pages & 4 unused landing components.',
    ],
  },
  {
    priority: 'Priority 3 — Performance & Scalability',
    badge: 'Recommended (Not Yet Implemented)',
    items: [
      'Add server-side pagination to all unbounded list endpoints (orders, payments, invoices, quotations, procurement, fulfilment, disputes).',
      'Fix N+1 parts_count query inside CategoryController::listSubcategories().',
      'Offload large video processing, DomPDF rendering & CSV exports (> 500 rows) to queues.',
      'Migrate private filesystem disk to S3 / MinIO for horizontal scaling.',
      'Replace per_page=100 dropdown fetches with async server-side search.',
    ],
  },
  {
    priority: 'Priority 4 — Strategic Future Roadmap',
    badge: 'Proposed Future Vision',
    items: [
      'Optional Razorpay / Cashfree online payment gateway alongside offline verification.',
      'DLT-compliant live SMS OTP (MSG91/Twilio) & WhatsApp Business API order alerts.',
      'Courier API tracking webhooks (Shiprocket / Delhivery / BlueDart).',
      'GST e-Invoicing (IRN), CGST/SGST vs IGST split, and credit notes on refunds.',
      'Regional i18n language packs (e.g., Tamil, Hindi) alongside English.',
      'Vitest + React Testing Library + Playwright E2E automated test suite.',
      'Laravel Scheduler maintenance jobs, Sentry/OpenTelemetry monitoring, PWA & multi-warehouse support.',
    ],
  },
];
