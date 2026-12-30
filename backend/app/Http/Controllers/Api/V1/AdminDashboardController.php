<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AdminDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $warehouseOnHand = (int) DB::table('warehouse_stock')->sum('quantity_on_hand');
        $warehouseReserved = (int) DB::table('warehouse_stock')->sum('quantity_reserved');
        $warehouseDamaged = (int) DB::table('warehouse_stock')->sum('quantity_damaged');
        $warehouseQty = (int) DB::table('warehouse_stock')
            ->selectRaw('COALESCE(SUM(CASE WHEN quantity_on_hand - quantity_reserved - quantity_damaged > 0 THEN quantity_on_hand - quantity_reserved - quantity_damaged ELSE 0 END), 0) as total')
            ->value('total');
        $warehouseValue = (float) DB::table('warehouse_stock')
            ->selectRaw('COALESCE(SUM(quantity_on_hand * average_cost_price), 0) as total')
            ->value('total');

        $vendorQty = (int) DB::table('vendor_stock')->whereNull('deleted_at')->sum('available_quantity');
        $vendorValue = (float) DB::table('vendor_stock')
            ->whereNull('deleted_at')
            ->selectRaw('COALESCE(SUM(available_quantity * purchase_price), 0) as total')
            ->value('total');

        $pipelineStatuses = [
            'SUBMITTED',
            'UNDER_REVIEW',
            'NEED_MORE_INFO',
            'SOURCING',
            'QUOTED',
            'ACCEPTED',
        ];

        $rawCounts = DB::table('parts_requests')
            ->whereNull('deleted_at')
            ->select('status', DB::raw('COUNT(*) as aggregate'))
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $pipeline = collect($pipelineStatuses)->map(fn (string $status) => [
            'status' => str_replace('_', ' ', $status),
            'count' => (int) ($rawCounts[$status] ?? 0),
        ])->values();

        $recentLogs = AuditLog::query()
            ->latest('id')
            ->limit(8)
            ->get()
            ->map(fn (AuditLog $log) => [
                'id' => $log->id,
                'user_id' => $log->user_id,
                'user_name' => $log->user_name,
                'user_role' => $log->user_role,
                'action' => $log->action,
                'module' => $log->module,
                'entity_type' => $log->entity_type,
                'entity_id' => $log->entity_id,
                'description' => $log->description,
                'ip_address' => $log->ip_address,
                'metadata' => $log->metadata,
                'created_at' => $log->created_at?->toIso8601String(),
            ]);

        $driver = DB::connection()->getDriverName();
        $totalTables = count(Schema::getTables());

        return response()->json([
            'success' => true,
            'message' => 'Admin dashboard metrics loaded.',
            'data' => [
                'kpis' => [
                    'total_technicians' => DB::table('technician_profiles')->whereNull('deleted_at')->count(),
                    'pending_verifications' => DB::table('technician_profiles')
                        ->whereNull('deleted_at')
                        ->whereNotNull('submitted_at')
                        ->whereIn('verification_status', ['PENDING', 'UNDER_REVIEW', 'MORE_INFO_REQUIRED'])
                        ->count(),
                    'verified_technicians' => DB::table('technician_profiles')
                        ->whereNull('deleted_at')
                        ->where('verification_status', 'VERIFIED')
                        ->count(),
                    'total_vendors' => DB::table('vendors')->whereNull('deleted_at')->count(),
                    'pending_vendors' => DB::table('vendors')
                        ->whereNull('deleted_at')
                        ->whereIn('status', ['PENDING', 'UNDER_REVIEW', 'VISIT_SCHEDULED'])
                        ->count(),
                    'verified_vendors' => DB::table('vendors')->whereNull('deleted_at')->where('status', 'VERIFIED')->count(),
                    'total_parts' => DB::table('parts')->whereNull('deleted_at')->count(),
                    'active_parts' => DB::table('parts')->whereNull('deleted_at')->where('is_active', true)->count(),
                    'out_of_stock_parts' => DB::table('parts')->whereNull('deleted_at')->where('stock_status', 'OUT_OF_STOCK')->count(),
                    'our_stock_parts' => DB::table('parts')->whereNull('deleted_at')->where('part_source', 'OUR_STOCK')->count(),
                    'supplier_stock_parts' => DB::table('parts')->whereNull('deleted_at')->where('part_source', 'SUPPLIER_STOCK')->count(),
                    'pending_parts_requests' => DB::table('parts_requests')
                        ->whereNull('deleted_at')
                        ->whereIn('status', ['SUBMITTED', 'PENDING_QUOTATION', 'UNDER_REVIEW', 'NEED_MORE_INFO', 'SOURCING'])
                        ->whereNotExists(function ($q) {
                            $q->select(DB::raw(1))
                                ->from('quotations')
                                ->whereColumn('quotations.parts_request_id', 'parts_requests.id')
                                ->whereNull('quotations.deleted_at')
                                ->whereIn('quotations.status', ['SENT', 'REVISED', 'ACCEPTED']);
                        })
                        ->count(),
                    'active_quotations' => DB::table('quotations')
                        ->whereNull('deleted_at')
                        ->whereIn('status', ['DRAFT', 'SENT', 'REVISION_REQUESTED', 'REVISED'])
                        ->count(),
                    'confirmed_orders' => DB::table('orders')
                        ->whereNull('deleted_at')
                        ->whereIn('status', ['CONFIRMED', 'PAYMENT_PENDING', 'PACKING', 'READY_FOR_DISPATCH', 'PAYMENT_VERIFIED'])
                        ->count(),
                    'shipped_orders' => DB::table('orders')
                        ->whereNull('deleted_at')
                        ->whereIn('status', ['SHIPPED', 'DISPATCHED'])
                        ->count(),
                    'awaiting_payment_orders' => DB::table('orders')
                        ->whereNull('deleted_at')
                        ->where('payment_status', 'PENDING')
                        ->whereNotIn('status', ['CANCELLED'])
                        ->count(),
                    'completed_orders' => DB::table('orders')
                        ->whereNull('deleted_at')
                        ->whereIn('status', ['DELIVERED', 'COMPLETED'])
                        ->where('payment_status', 'SUCCESS')
                        ->count(),
                    'pending_payments' => DB::table('payments')
                        ->whereIn('status', ['SUBMITTED', 'UNDER_VERIFICATION'])
                        ->count(),
                    'verified_payments' => DB::table('payments')
                        ->where('status', 'VERIFIED')
                        ->count(),
                    'total_warehouse_stock' => $warehouseQty,
                    'warehouse_on_hand' => $warehouseOnHand,
                    'warehouse_reserved' => $warehouseReserved,
                    'warehouse_damaged' => $warehouseDamaged,
                    'vendor_stock' => $vendorQty,
                    'pending_procurement' => DB::table('purchase_orders')
                        ->whereNull('deleted_at')
                        ->whereIn('status', ['DRAFT', 'REQUESTED', 'VENDOR_CONTACTED', 'PURCHASED', 'ORDERED', 'PARTIALLY_RECEIVED'])
                        ->count(),
                    'dispatched_orders' => DB::table('orders')
                        ->whereNull('deleted_at')
                        ->whereIn('status', ['SHIPPED', 'DISPATCHED'])
                        ->count(),
                    'delivered_orders' => DB::table('orders')
                        ->whereNull('deleted_at')
                        ->where('status', 'DELIVERED')
                        ->where(function ($q) {
                            $q->whereNull('payment_status')->orWhere('payment_status', '!=', 'SUCCESS');
                        })
                        ->count(),
                    'open_disputes' => DB::table('disputes')
                        ->whereNull('deleted_at')
                        ->whereIn('status', ['OPEN', 'UNDER_REVIEW', 'EVIDENCE_REQUESTED'])
                        ->count(),
                ],
                'inventory_split' => [
                    ['name' => 'Warehouse Stock', 'quantity' => $warehouseQty, 'value' => round($warehouseValue, 2)],
                    ['name' => 'Supplier Stock', 'quantity' => $vendorQty, 'value' => round($vendorValue, 2)],
                ],
                'request_pipeline' => $pipeline,
                'recent_audit_logs' => $recentLogs,
                'system' => [
                    'database' => DB::connection()->getDatabaseName(),
                    'driver' => $driver,
                    'total_tables' => $totalTables,
                    'part_categories' => DB::table('part_categories')->whereNull('deleted_at')->count(),
                    'vehicle_brands' => DB::table('vehicle_brands')->whereNull('deleted_at')->count(),
                ],
            ],
        ]);
    }
}
