<?php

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
use App\Http\Controllers\Api\V1\FulfilmentAndDisputeController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\OrderPaymentInvoiceController;
use App\Http\Controllers\Api\V1\OtpController;
use App\Http\Controllers\Api\V1\ProfileAndSecurityController;
use App\Http\Controllers\Api\V1\TechnicianDashboardController;
use App\Http\Controllers\Api\V1\TechnicianRegistrationController;
use App\Http\Controllers\Api\V1\TechnicianRequestController;
use App\Http\Controllers\Api\V1\TechnicianVerificationController;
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
            'message' => $dbConnected ? 'PARTSPHERE API is healthy.' : 'Database connection unavailable.',
            'data' => [
                'app' => config('app.name', 'PARTSPHERE'),
                'version' => 'v1',
                'phase' => 7,
                'database_connected' => $dbConnected,
                'database_driver' => $driver,
                'timestamp' => now()->toIso8601String(),
            ],
        ], $dbConnected ? 200 : 503);
    });

    // Public OTP & Registration
    Route::prefix('otp')->group(function () {
        Route::post('/send', [OtpController::class, 'send'])->middleware('throttle:5,1');
        Route::post('/verify', [OtpController::class, 'verify'])->middleware('throttle:10,1');
    });

    Route::prefix('auth')->group(function () {
        Route::get('/registration-config', [TechnicianRegistrationController::class, 'registrationConfig']);
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
        Route::post('/register-technician', [TechnicianRegistrationController::class, 'register'])->middleware('throttle:5,1');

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

        // Shared authorized private media/PDF streaming
        Route::get('/invoices/{invoice}/pdf', [OrderPaymentInvoiceController::class, 'downloadInvoicePdf'])->whereNumber('invoice');
        Route::get('/payments/{payment}/screenshot', [OrderPaymentInvoiceController::class, 'streamPaymentScreenshot'])->whereNumber('payment');
        Route::get('/packing-evidence/{evidence}/file', [FulfilmentAndDisputeController::class, 'streamPackingEvidence'])->whereNumber('evidence');
        Route::get('/delivery-evidence/{evidence}/file', [FulfilmentAndDisputeController::class, 'streamDeliveryEvidence'])->whereNumber('evidence');
        Route::get('/parts-requests/{partsRequest}/items/{item}/photos/{photoId}', [TechnicianRequestController::class, 'streamItemPhoto'])->whereNumber(['partsRequest', 'item']);
        Route::get('/quotations/{quotation}/items/{item}/photos/{photoId}', [AdminRequestAndQuotationController::class, 'streamActualPartPhoto'])->whereNumber(['quotation', 'item']);
    });

    // Super Admin routes
    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'active', 'role:SUPER_ADMIN'])
        ->group(function () {
            Route::get('/dashboard', [AdminDashboardController::class, 'index']);
            Route::get('/audit-logs', [AdminAuditLogController::class, 'index']);
            Route::get('/settings', [AdminSettingController::class, 'index']);
            Route::put('/settings', [AdminSettingController::class, 'update']);
            Route::get('/mail/status', [AdminEmailController::class, 'status']);
            Route::post('/mail/test', [AdminEmailController::class, 'sendTest'])->middleware('throttle:5,1');
            Route::get('/module-status/{module}', [AdminModuleStatusController::class, 'show']);

            // Phase 2: Technicians
            Route::get('/technicians', [AdminTechnicianController::class, 'index']);
            Route::get('/technicians/pending', [AdminTechnicianController::class, 'pending']);
            Route::get('/technicians/{profile}', [AdminTechnicianController::class, 'show'])->whereNumber('profile');
            Route::get('/technicians/{profile}/documents/{document}/file', [AdminTechnicianController::class, 'streamDocument'])->whereNumber(['profile', 'document']);
            Route::post('/technicians/{profile}/documents/{document}/review', [AdminTechnicianController::class, 'reviewDocument'])->whereNumber(['profile', 'document']);
            Route::post('/technicians/{profile}/status', [AdminTechnicianController::class, 'updateStatus'])->whereNumber('profile');

            // Phase 3: Vendors (no login access!)
            Route::get('/vendors', [AdminVendorController::class, 'index']);
            Route::post('/vendors', [AdminVendorController::class, 'store']);
            Route::get('/vendors/{vendor}', [AdminVendorController::class, 'show'])->whereNumber('vendor');
            Route::put('/vendors/{vendor}', [AdminVendorController::class, 'update'])->whereNumber('vendor');
            Route::post('/vendors/{vendor}/status', [AdminVendorController::class, 'updateStatus'])->whereNumber('vendor');
            Route::post('/vendors/{vendor}/visits', [AdminVendorController::class, 'storeVisit'])->whereNumber('vendor');
            Route::post('/vendors/{vendor}/documents', [AdminVendorController::class, 'uploadDocument'])->whereNumber('vendor');
            Route::get('/vendors/{vendor}/documents/{document}/file', [AdminVendorController::class, 'streamDocument'])->whereNumber(['vendor', 'document']);

            // Phase 3: Catalogue & Vehicle Compatibility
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

            // Strictly VERIFIED technicians only!
            Route::middleware('verified.technician')->group(function () {
                Route::get('/parts-requests/access-check', [TechnicianVerificationController::class, 'partsRequestAccessCheck']);
                Route::get('/parts-requests', [TechnicianRequestController::class, 'index']);
                Route::post('/parts-requests', [TechnicianRequestController::class, 'store']);
                Route::get('/parts-requests/{partsRequest}', [TechnicianRequestController::class, 'show'])->whereNumber('partsRequest');
                Route::post('/parts-requests/{partsRequest}/items/{item}/photo', [TechnicianRequestController::class, 'uploadItemPhoto'])->whereNumber(['partsRequest', 'item']);

                Route::get('/quotations', [TechnicianRequestController::class, 'quotations']);
                Route::post('/quotations/{quotation}/respond', [TechnicianRequestController::class, 'respondToQuotation'])->whereNumber('quotation');

                Route::get('/orders', [OrderPaymentInvoiceController::class, 'technicianOrders']);
                Route::post('/orders/{order}/payments', [OrderPaymentInvoiceController::class, 'submitPayment'])->whereNumber('order');
                Route::get('/invoices', [OrderPaymentInvoiceController::class, 'technicianInvoices']);

                Route::post('/orders/{order}/delivery-evidence', [FulfilmentAndDisputeController::class, 'uploadDeliveryEvidence'])->whereNumber('order');
                Route::post('/orders/{order}/confirm-delivery', [FulfilmentAndDisputeController::class, 'confirmDelivery'])->whereNumber('order');

                Route::get('/disputes', [FulfilmentAndDisputeController::class, 'technicianDisputes']);
                Route::post('/orders/{order}/disputes', [FulfilmentAndDisputeController::class, 'storeDispute'])->whereNumber('order');
            });
        });
});
