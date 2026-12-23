<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AdminModuleStatusController extends Controller
{
    private const MODULE_MAP = [
        'technicians' => ['phase' => 'Phase 2', 'tables' => ['technician_profiles', 'technician_documents'], 'description' => 'Manage technician profiles, workshop details, and document history.'],
        'technician-verifications' => ['phase' => 'Phase 2', 'tables' => ['technician_profiles', 'technician_documents', 'technician_verifications'], 'description' => 'Review live camera selfies, workshop photos, and identity proofs before approval.'],
        'vendors' => ['phase' => 'Phase 3', 'tables' => ['vendors', 'vendor_documents'], 'description' => 'Admin-managed external suppliers. Vendors intentionally have no login accounts.'],
        'vendor-verifications' => ['phase' => 'Phase 3', 'tables' => ['vendors', 'vendor_visits', 'vendor_documents'], 'description' => 'Track physical shop visits, identity verification, and parts inspection notes.'],
        'parts' => ['phase' => 'Phase 3', 'tables' => ['part_categories', 'parts'], 'description' => 'Central automotive spare parts catalogue with HSN codes and GST defaults.'],
        'vehicle-brands' => ['phase' => 'Phase 3', 'tables' => ['vehicle_brands'], 'description' => 'Manage supported automotive brands.'],
        'vehicle-models' => ['phase' => 'Phase 3', 'tables' => ['vehicle_models'], 'description' => 'Manage vehicle models mapped to brands.'],
        'vehicle-variants' => ['phase' => 'Phase 3', 'tables' => ['vehicle_variants'], 'description' => 'Manage manufacturing years, fuel types, transmissions, and engine codes.'],
        'compatibilities' => ['phase' => 'Phase 3', 'tables' => ['part_compatibilities'], 'description' => 'Verified part-to-vehicle fitment matrix.'],
        'warehouse-inventory' => ['phase' => 'Phase 3', 'tables' => ['warehouse_stock', 'stock_movements'], 'description' => 'SUPER_ADMIN_WAREHOUSE_STOCK owned exclusively by Super Admin.'],
        'vendor-stock' => ['phase' => 'Phase 3', 'tables' => ['vendor_stock'], 'description' => 'VENDOR_AVAILABLE_STOCK tracked separately from warehouse inventory.'],
        'parts-requests' => ['phase' => 'Phase 4', 'tables' => ['parts_requests', 'parts_request_items'], 'description' => 'Incoming multi-part vehicle requirement requests from verified technicians.'],
        'quotations' => ['phase' => 'Phase 4', 'tables' => ['quotations', 'quotation_items'], 'description' => 'Inspected part quotations with GST, courier charges, and revision history.'],
        'orders' => ['phase' => 'Phase 5', 'tables' => ['orders', 'order_items'], 'description' => 'Confirmed technician orders with transactional stock reservation.'],
        'procurement' => ['phase' => 'Phase 5', 'tables' => ['purchase_orders', 'purchase_order_items'], 'description' => 'Multi-vendor procurement supporting partial quantities and physical receipt inspection.'],
        'vendor-purchases' => ['phase' => 'Phase 5', 'tables' => ['vendor_payments', 'purchase_orders'], 'description' => 'Offline vendor purchase payment records and uploaded receipts.'],
        'payments' => ['phase' => 'Phase 5', 'tables' => ['payments', 'payment_verifications'], 'description' => 'Offline payment verification (UPI, Bank Transfer, optional Cash). Never auto-verified by screenshot.'],
        'proforma-invoices' => ['phase' => 'Phase 5', 'tables' => ['invoices', 'invoice_items'], 'description' => 'Proforma invoices generated after order confirmation and before payment.'],
        'final-invoices' => ['phase' => 'Phase 5', 'tables' => ['invoices', 'invoice_items'], 'description' => 'Locked final GST invoices generated strictly after payment verification.'],
        'packing-evidence' => ['phase' => 'Phase 6', 'tables' => ['packing_evidence'], 'description' => 'Pre-dispatch verification checklist, actual part photos, and packing videos.'],
        'shipments' => ['phase' => 'Phase 6', 'tables' => ['shipments'], 'description' => 'Courier dispatch, tracking numbers, and delivery milestones.'],
        'delivery-evidence' => ['phase' => 'Phase 6', 'tables' => ['delivery_evidence'], 'description' => 'Technician unboxing videos, received-part photos, and receipt confirmation.'],
        'disputes' => ['phase' => 'Phase 6', 'tables' => ['disputes'], 'description' => 'Separate discrepancy claims for wrong, damaged, or missing items.'],
        'reports' => ['phase' => 'Phase 7', 'tables' => ['orders', 'payments', 'invoices', 'stock_movements'], 'description' => 'Operational, inventory, GST, and procurement analytics reports.'],
    ];

    public function show(string $module): JsonResponse
    {
        if (! isset(self::MODULE_MAP[$module])) {
            return response()->json([
                'success' => false,
                'message' => 'Unknown module key.',
            ], 404);
        }

        $config = self::MODULE_MAP[$module];
        $tables = collect($config['tables'])->map(function (string $table) {
            $exists = Schema::hasTable($table);

            return [
                'name' => $table,
                'exists' => $exists,
                'count' => $exists ? DB::table($table)->count() : 0,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'Module schema status retrieved.',
            'data' => [
                'module' => $module,
                'phase' => $config['phase'],
                'description' => $config['description'],
                'tables' => $tables,
            ],
        ]);
    }
}
