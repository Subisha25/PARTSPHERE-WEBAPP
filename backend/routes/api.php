<?php

use App\Http\Controllers\Api\V1\AccountActivationController;
use App\Http\Controllers\Api\V1\AdminAuditLogController;
use App\Http\Controllers\Api\V1\AdminCatalogueController;
use App\Http\Controllers\Api\V1\AdminDashboardController;
use App\Http\Controllers\Api\V1\AdminEmailController;
use App\Http\Controllers\Api\V1\AdminInventoryController;
use App\Http\Controllers\Api\V1\AdminModuleStatusController;
use App\Http\Controllers\Api\V1\AdminProcurementController;
use App\Http\Controllers\Api\V1\AdminReportController;
use App\Http\Controllers\Api\V1\AdminRequestAndQuotationController;
use App\Http\Controllers\Api\V1\AdminSettingController;
use App\Http\Controllers\Api\V1\AdminTechnicianController;
use App\Http\Controllers\Api\V1\AdminVendorController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\ChatController;
use App\Http\Controllers\Api\V1\FulfilmentAndDisputeController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\OrderPaymentInvoiceController;
use App\Http\Controllers\Api\V1\OtpController;
use App\Http\Controllers\Api\V1\PartsBulkImportController;
use App\Http\Controllers\Api\V1\PasswordResetController;
use App\Http\Controllers\Api\V1\ProfileAndSecurityController;
use App\Http\Controllers\Api\V1\SparePartsCatalogueController;
use App\Http\Controllers\Api\V1\SpherePartsController;
use App\Http\Controllers\Api\V1\TechnicianDashboardController;
use App\Http\Controllers\Api\V1\TechnicianRegistrationController;
use App\Http\Controllers\Api\V1\TechnicianRequestController;
use App\Http\Controllers\Api\V1\TechnicianVerificationController;
use App\Http\Controllers\Api\V1\VendorRegistrationController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', function () {
        $dbConnected = false;
        $driver = DB::connection()->getDriverName();

        try {
            DB::connection()->getPdo();
            $dbConnected = true;
        } catch (Throwable) {
            $dbConnected = false;
        }

        return response()->json([
            'success' => $dbConnected,
            'message' => $dbConnected ? 'VRepair API is healthy.' : 'Database connection unavailable.',
            'data' => [
                'app' => config('app.name', 'VRepair'),
                'version' => 'v1',
                'phase' => 7,
                'database_connected' => $dbConnected,
                'database_driver' => $driver,
                'timestamp' => now()->toIso8601String(),
            ],
        ], $dbConnected ? 200 : 503);
    });

    // Environment-aware rate limits: generous in local dev testing, stricter in production.
    $isLocal = app()->environment('local');
    $registerLimit = $isLocal ? 'throttle:60,1' : 'throttle:10,1';
    $otpSendLimit = $isLocal ? 'throttle:30,1' : 'throttle:5,1';
    $otpVerifyLimit = $isLocal ? 'throttle:40,1' : 'throttle:10,1';

    // Public Supplier Registration (creates NO login account!)
    Route::post('/vendors/register', [VendorRegistrationController::class, 'register'])->middleware($registerLimit);
    Route::post('/suppliers/register', [VendorRegistrationController::class, 'register'])->middleware($registerLimit);

    // Public Categories Tree (read-only), Public Our Spare Parts Catalogue (price-free), Theme & Account Activation
    Route::get('/theme', [AdminSettingController::class, 'theme']);
    Route::get('/categories/tree', [CategoryController::class, 'tree']);
    Route::prefix('public/our-spare-parts')->group(function () {
        Route::get('/categories', [SparePartsCatalogueController::class, 'categories']);
        Route::get('/categories/{category}/subcategories', [SparePartsCatalogueController::class, 'subcategories'])->whereNumber('category');
        Route::get('/parts', [SparePartsCatalogueController::class, 'parts']);
        Route::get('/parts/{part}/images/{imageId}', [SparePartsCatalogueController::class, 'streamPartImage'])->whereNumber('part');
    });
    Route::get('/auth/activation/{token}', [AccountActivationController::class, 'show'])->middleware('throttle:30,1');
    Route::post('/auth/activate', [AccountActivationController::class, 'activate'])->middleware($registerLimit);

    // Public OTP & Registration
    Route::prefix('otp')->group(function () use ($otpSendLimit, $otpVerifyLimit) {
        Route::post('/send', [OtpController::class, 'send'])->middleware($otpSendLimit);
        Route::post('/verify', [OtpController::class, 'verify'])->middleware($otpVerifyLimit);
    });

    Route::prefix('auth')->group(function () use ($registerLimit) {
        Route::get('/registration-config', [TechnicianRegistrationController::class, 'registrationConfig']);
        Route::post('/login', [AuthController::class, 'login'])->middleware($registerLimit);
        Route::post('/register-technician', [TechnicianRegistrationController::class, 'register'])->middleware($registerLimit);
        Route::post('/forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:6,1');
        Route::post('/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:10,1');

        Route::middleware(['auth:sanctum', 'active'])->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    // Shared authenticated endpoints (SUPER_ADMIN & TECHNICIAN only; VENDOR always blocked)
    Route::middleware(['auth:sanctum', 'active', 'role:SUPER_ADMIN,TECHNICIAN'])->group(function () {
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::post('/notifications/{id}/read', [NotificationController::class, 'markRead'])->whereNumber('id');
        Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);
        Route::get('/payment-methods', [OrderPaymentInvoiceController::class, 'paymentMethods']);

        // Profile, Photo, Password Change & Account Security
        Route::prefix('profile')->group(function () {
            Route::get('/', [ProfileAndSecurityController::class, 'show']);
            Route::put('/', [ProfileAndSecurityController::class, 'update']);
            Route::post('/photo', [ProfileAndSecurityController::class, 'uploadPhoto']);
            Route::delete('/photo', [ProfileAndSecurityController::class, 'deletePhoto']);
            Route::get('/photo', [ProfileAndSecurityController::class, 'streamPhoto']);
            Route::post('/change-password', [ProfileAndSecurityController::class, 'changePassword'])->middleware('throttle:10,1');
            Route::get('/security', [ProfileAndSecurityController::class, 'security']);
            Route::post('/logout-others', [ProfileAndSecurityController::class, 'logoutOtherSessions']);
        });

        // Authenticated price-free "Our Spare Parts" catalogue browser
        Route::prefix('our-spare-parts')->group(function () {
            Route::get('/categories', [SparePartsCatalogueController::class, 'categories']);
            Route::get('/categories/{category}/subcategories', [SparePartsCatalogueController::class, 'subcategories'])->whereNumber('category');
            Route::get('/parts', [SparePartsCatalogueController::class, 'parts']);
            Route::get('/parts/{part}/images/{imageId}', [SparePartsCatalogueController::class, 'streamPartImage'])->whereNumber('part');
        });

        // Shared authorized private media/PDF streaming
        Route::get('/invoices/{invoice}/pdf', [OrderPaymentInvoiceController::class, 'downloadInvoicePdf'])->whereNumber('invoice');
        Route::get('/orders/{order}/parts/{part}/images/{imageId}', [OrderPaymentInvoiceController::class, 'streamOrderPartImage'])->whereNumber(['order', 'part']);
        Route::get('/payments/{payment}/screenshot', [OrderPaymentInvoiceController::class, 'streamPaymentScreenshot'])->whereNumber('payment');
        Route::get('/packing-evidence/{evidence}/file', [FulfilmentAndDisputeController::class, 'streamPackingEvidence'])->whereNumber('evidence');
        Route::get('/delivery-evidence/{evidence}/file', [FulfilmentAndDisputeController::class, 'streamDeliveryEvidence'])->whereNumber('evidence');
        Route::get('/parts-requests/{partsRequest}/items/{item}/photos/{photoId}', [TechnicianRequestController::class, 'streamItemPhoto'])->whereNumber(['partsRequest', 'item']);
        Route::get('/parts-requests/{partsRequest}/voice/{voiceId}', [TechnicianRequestController::class, 'streamVoiceRecording'])->whereNumber('partsRequest');
        Route::get('/quotations/{quotation}/items/{item}/photos/{photoId}', [AdminRequestAndQuotationController::class, 'streamActualPartPhoto'])->whereNumber(['quotation', 'item']);

        // Communication: Direct Chat (Admin <-> Technician) & Group Chat (All Technicians)
        Route::prefix('chat')->group(function () {
            Route::get('/status', [ChatController::class, 'status']);
            Route::get('/unread-summary', [ChatController::class, 'unreadSummary']);
            Route::get('/conversations', [ChatController::class, 'conversations']);
            Route::get('/technicians', [ChatController::class, 'technicians']);
            Route::post('/direct', [ChatController::class, 'openDirect']);
            Route::get('/group', [ChatController::class, 'group']);
            Route::post('/group/members', [ChatController::class, 'updateGroupMember']);
            Route::get('/conversations/{conversation}/messages', [ChatController::class, 'messages'])->whereNumber('conversation');
            Route::post('/conversations/{conversation}/messages', [ChatController::class, 'sendMessage'])->whereNumber('conversation');
            Route::post('/conversations/{conversation}/read', [ChatController::class, 'markRead'])->whereNumber('conversation');
            Route::post('/conversations/{conversation}/typing', [ChatController::class, 'typing'])->whereNumber('conversation');
            Route::post('/messages/{message}/pin', [ChatController::class, 'togglePin'])->whereNumber('message');
            Route::get('/attachments/{attachment}', [ChatController::class, 'streamAttachment'])->whereNumber('attachment');
        });
    });

    // Super Admin routes
    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'active', 'role:SUPER_ADMIN'])
        ->group(function () {
            Route::get('/dashboard', [AdminDashboardController::class, 'index']);
            Route::get('/audit-logs', [AdminAuditLogController::class, 'index']);
            Route::get('/settings', [AdminSettingController::class, 'index']);
            Route::put('/settings', [AdminSettingController::class, 'update']);
            Route::get('/theme', [AdminSettingController::class, 'theme']);
            Route::put('/theme', [AdminSettingController::class, 'updateTheme']);
            Route::get('/mail/status', [AdminEmailController::class, 'status']);
            Route::post('/mail/test', [AdminEmailController::class, 'sendTest'])->middleware('throttle:5,1');
            Route::get('/module-status/{module}', [AdminModuleStatusController::class, 'show']);

            // Phase 2: Technicians
            Route::get('/technicians', [AdminTechnicianController::class, 'index']);
            Route::post('/technicians', [AdminTechnicianController::class, 'store']);
            Route::get('/technicians/pending', [AdminTechnicianController::class, 'pending']);
            Route::get('/technicians/{profile}', [AdminTechnicianController::class, 'show'])->whereNumber('profile');
            Route::get('/technicians/{profile}/documents/{document}/file', [AdminTechnicianController::class, 'streamDocument'])->whereNumber(['profile', 'document']);
            Route::post('/technicians/{profile}/documents/{document}/review', [AdminTechnicianController::class, 'reviewDocument'])->whereNumber(['profile', 'document']);
            Route::post('/technicians/{profile}/status', [AdminTechnicianController::class, 'updateStatus'])->whereNumber('profile');
            Route::post('/technicians/{profile}/resend-credentials', [AdminTechnicianController::class, 'resendApprovalCredentials'])->whereNumber('profile')->middleware('throttle:5,1');

            // Phase 3: Vendors (no login access!)
            Route::get('/vendors', [AdminVendorController::class, 'index']);
            Route::post('/vendors', [AdminVendorController::class, 'store']);
            Route::get('/vendors/{vendor}', [AdminVendorController::class, 'show'])->whereNumber('vendor');
            Route::put('/vendors/{vendor}', [AdminVendorController::class, 'update'])->whereNumber('vendor');
            Route::post('/vendors/{vendor}/status', [AdminVendorController::class, 'updateStatus'])->whereNumber('vendor');
            Route::post('/vendors/{vendor}/verify-details', [AdminVendorController::class, 'verifyWithDetails'])->whereNumber('vendor');
            Route::post('/vendors/{vendor}/visits', [AdminVendorController::class, 'storeVisit'])->whereNumber('vendor');
            Route::post('/vendors/{vendor}/documents', [AdminVendorController::class, 'uploadDocument'])->whereNumber('vendor');
            Route::get('/vendors/{vendor}/documents/{document}/file', [AdminVendorController::class, 'streamDocument'])->whereNumber(['vendor', 'document']);

            // Universal Categories & Subcategories
            Route::get('/category-tree', [CategoryController::class, 'tree']);
            Route::get('/categories-main', [CategoryController::class, 'listCategories']);
            Route::post('/categories-main', [CategoryController::class, 'storeCategory']);
            Route::get('/subcategories', [CategoryController::class, 'listSubcategories']);
            Route::post('/subcategories', [CategoryController::class, 'storeSubcategory']);
            Route::put('/categories/{category}', [CategoryController::class, 'update'])->whereNumber('category');
            Route::post('/categories/{category}/toggle', [CategoryController::class, 'toggleActive'])->whereNumber('category');

            // Excel Bulk Import & Bulk Image Upload for Parts
            Route::get('/sphere-parts/import/template', [PartsBulkImportController::class, 'downloadTemplate']);
            Route::post('/sphere-parts/import/preview', [PartsBulkImportController::class, 'preview']);
            Route::post('/sphere-parts/import/confirm', [PartsBulkImportController::class, 'confirm']);
            Route::post('/sphere-parts/bulk-images/preview', [SpherePartsController::class, 'bulkPreviewImages']);
            Route::post('/sphere-parts/bulk-images/upload', [SpherePartsController::class, 'bulkUploadImages']);

            // Universal SPHERE PARTS Module
            Route::get('/sphere-parts', [SpherePartsController::class, 'index']);
            Route::post('/sphere-parts', [SpherePartsController::class, 'store']);
            Route::get('/sphere-parts/{part}', [SpherePartsController::class, 'show'])->whereNumber('part');
            Route::put('/sphere-parts/{part}', [SpherePartsController::class, 'update'])->whereNumber('part');
            Route::post('/sphere-parts/{part}/stock', [SpherePartsController::class, 'adjustStock'])->whereNumber('part');
            Route::post('/sphere-parts/{part}/images', [SpherePartsController::class, 'addImages'])->whereNumber('part');
            Route::delete('/sphere-parts/{part}/images/{imageId}', [SpherePartsController::class, 'removeImage'])->whereNumber('part');
            Route::get('/sphere-parts/{part}/images/{imageId}', [SpherePartsController::class, 'streamImage'])->whereNumber('part');

            // Phase 3: Legacy Catalogue & Vehicle Compatibility (preserved for existing records)
            Route::get('/categories', [AdminCatalogueController::class, 'categories']);
            Route::post('/categories', [AdminCatalogueController::class, 'storeCategory']);
            Route::get('/vehicle-brands', [AdminCatalogueController::class, 'vehicleBrands']);
            Route::post('/vehicle-brands', [AdminCatalogueController::class, 'storeVehicleBrand']);
            Route::get('/vehicle-models', [AdminCatalogueController::class, 'vehicleModels']);
            Route::post('/vehicle-models', [AdminCatalogueController::class, 'storeVehicleModel']);
            Route::get('/vehicle-variants', [AdminCatalogueController::class, 'vehicleVariants']);
            Route::post('/vehicle-variants', [AdminCatalogueController::class, 'storeVehicleVariant']);
            Route::get('/parts', [AdminCatalogueController::class, 'parts']);
            Route::post('/parts', [AdminCatalogueController::class, 'storePart']);
            Route::put('/parts/{part}', [AdminCatalogueController::class, 'updatePart'])->whereNumber('part');
            Route::get('/parts/{part}/photo', [AdminCatalogueController::class, 'streamPartPhoto'])->whereNumber('part');
            Route::get('/compatibilities', [AdminCatalogueController::class, 'compatibilities']);
            Route::post('/compatibilities', [AdminCatalogueController::class, 'storeCompatibility']);
            Route::delete('/compatibilities/{compatibility}', [AdminCatalogueController::class, 'destroyCompatibility'])->whereNumber('compatibility');

            // Phase 3: Dual Inventory (strictly separated)
            Route::get('/inventory/warehouse', [AdminInventoryController::class, 'warehouseIndex']);
            Route::post('/inventory/warehouse/receive', [AdminInventoryController::class, 'warehouseReceive']);
            Route::post('/inventory/warehouse/adjust', [AdminInventoryController::class, 'warehouseAdjust']);
            Route::get('/inventory/movements', [AdminInventoryController::class, 'movements']);
            Route::get('/inventory/vendor', [AdminInventoryController::class, 'vendorStockIndex']);
            Route::post('/inventory/vendor', [AdminInventoryController::class, 'storeVendorStock']);

            // Phase 4: Requests & Quotations
            Route::get('/parts-requests', [AdminRequestAndQuotationController::class, 'requestsIndex']);
            Route::get('/parts-requests/{partsRequest}', [AdminRequestAndQuotationController::class, 'requestShow'])->whereNumber('partsRequest');
            Route::post('/parts-requests/{partsRequest}/status', [AdminRequestAndQuotationController::class, 'updateRequestStatus'])->whereNumber('partsRequest');
            Route::post('/parts-requests/{partsRequest}/items/{item}/match-part', [AdminRequestAndQuotationController::class, 'matchRequestItemPart'])->whereNumber(['partsRequest', 'item']);
            Route::post('/parts-requests/{partsRequest}/items/{item}/correct-details', [AdminRequestAndQuotationController::class, 'correctRequestItemDetails'])->whereNumber(['partsRequest', 'item']);
            Route::get('/quotations', [AdminRequestAndQuotationController::class, 'quotationsIndex']);
            Route::post('/quotations', [AdminRequestAndQuotationController::class, 'storeQuotation']);
            Route::post('/quotations/{quotation}/items/{item}/photo', [AdminRequestAndQuotationController::class, 'uploadActualPartPhoto'])->whereNumber(['quotation', 'item']);

            // Phase 5: Procurement, Orders, Payments, Invoices
            Route::get('/procurement', [AdminProcurementController::class, 'index']);
            Route::post('/procurement', [AdminProcurementController::class, 'store']);
            Route::post('/procurement/{purchaseOrder}/status', [AdminProcurementController::class, 'updateStatus'])->whereNumber('purchaseOrder');
            Route::post('/procurement/{purchaseOrder}/payments', [AdminProcurementController::class, 'recordVendorPayment'])->whereNumber('purchaseOrder');
            Route::post('/procurement/{purchaseOrder}/inspect', [AdminProcurementController::class, 'receiveAndInspect'])->whereNumber('purchaseOrder');

            Route::get('/orders', [OrderPaymentInvoiceController::class, 'adminOrders']);
            Route::get('/orders/{order}', [OrderPaymentInvoiceController::class, 'showAdminOrder'])->whereNumber('order');
            Route::post('/orders/{order}/confirm-payment', [OrderPaymentInvoiceController::class, 'confirmPayment'])->whereNumber('order');
            Route::post('/orders/{order}/complete', [OrderPaymentInvoiceController::class, 'completeOrder'])->whereNumber('order');
            Route::post('/orders/{order}/retry-invoice-email', [OrderPaymentInvoiceController::class, 'retryInvoiceEmail'])->whereNumber('order');
            Route::get('/payments', [OrderPaymentInvoiceController::class, 'adminPayments']);
            Route::post('/payments/{payment}/verify', [OrderPaymentInvoiceController::class, 'verifyPayment'])->whereNumber('payment');
            Route::get('/invoices', [OrderPaymentInvoiceController::class, 'adminInvoices']);

            // Phase 6: Packing, Shipments, Delivery Evidence, Disputes
            Route::get('/packing-evidence', [FulfilmentAndDisputeController::class, 'adminPackingIndex']);
            Route::post('/orders/{order}/packing-evidence', [FulfilmentAndDisputeController::class, 'uploadPackingEvidence'])->whereNumber('order');
            Route::get('/shipments', [FulfilmentAndDisputeController::class, 'adminShipments']);
            Route::post('/orders/{order}/dispatch', [FulfilmentAndDisputeController::class, 'dispatchOrder'])->whereNumber('order');
            Route::get('/delivery-evidence', [FulfilmentAndDisputeController::class, 'adminDeliveryEvidence']);
            Route::get('/disputes', [FulfilmentAndDisputeController::class, 'adminDisputes']);
            Route::post('/disputes/{dispute}/resolve', [FulfilmentAndDisputeController::class, 'resolveDispute'])->whereNumber('dispute');

            // Phase 7: Reports (with CSV export)
            Route::get('/reports/{type}', [AdminReportController::class, 'show']);
        });

    // Technician routes
    Route::prefix('technician')
        ->middleware(['auth:sanctum', 'active', 'role:TECHNICIAN'])
        ->group(function () {
            Route::get('/dashboard', [TechnicianDashboardController::class, 'index']);
            Route::get('/verification', [TechnicianVerificationController::class, 'show']);
            Route::post('/documents', [TechnicianVerificationController::class, 'uploadDocument']);
            Route::get('/documents/{document}/file', [TechnicianVerificationController::class, 'downloadOwnDocument'])->whereNumber('document');
            Route::post('/verification/submit', [TechnicianVerificationController::class, 'submit']);
            Route::get('/reference-data', [TechnicianRequestController::class, 'referenceData']);
            Route::get('/catalogue/active', [SpherePartsController::class, 'activeCatalogue']);

            // Strictly VERIFIED technicians only!
            Route::middleware('verified.technician')->group(function () {
                Route::get('/ai/status', [TechnicianRequestController::class, 'aiStatus']);
                Route::post('/ai/analyze', [TechnicianRequestController::class, 'aiAnalyze'])->middleware('throttle:30,1');
                Route::get('/profile-snapshot', [TechnicianRequestController::class, 'profileSnapshot']);
                Route::get('/parts-requests/access-check', [TechnicianVerificationController::class, 'partsRequestAccessCheck']);
                Route::get('/parts-requests', [TechnicianRequestController::class, 'index']);
                Route::post('/parts-requests', [TechnicianRequestController::class, 'store']);
                Route::get('/parts-requests/{partsRequest}', [TechnicianRequestController::class, 'show'])->whereNumber('partsRequest');
                Route::post('/parts-requests/{partsRequest}/items/{item}/photo', [TechnicianRequestController::class, 'uploadItemPhoto'])->whereNumber(['partsRequest', 'item']);
                Route::post('/parts-requests/{partsRequest}/voice', [TechnicianRequestController::class, 'uploadVoiceRecording'])->whereNumber('partsRequest');

                Route::get('/quotations', [TechnicianRequestController::class, 'quotations']);
                Route::post('/quotations/{quotation}/respond', [TechnicianRequestController::class, 'respondToQuotation'])->whereNumber('quotation');

                Route::get('/orders', [OrderPaymentInvoiceController::class, 'technicianOrders']);
                Route::get('/orders/{order}', [OrderPaymentInvoiceController::class, 'showTechnicianOrder'])->whereNumber('order');
                Route::post('/orders/{order}/payments', [OrderPaymentInvoiceController::class, 'submitPayment'])->whereNumber('order');
                Route::get('/invoices', [OrderPaymentInvoiceController::class, 'technicianInvoices']);

                Route::post('/orders/{order}/delivery-evidence', [FulfilmentAndDisputeController::class, 'uploadDeliveryEvidence'])->whereNumber('order');
                Route::post('/orders/{order}/confirm-delivery', [FulfilmentAndDisputeController::class, 'confirmDelivery'])->whereNumber('order');

                Route::get('/disputes', [FulfilmentAndDisputeController::class, 'technicianDisputes']);
                Route::post('/orders/{order}/disputes', [FulfilmentAndDisputeController::class, 'storeDispute'])->whereNumber('order');
            });
        });
});
