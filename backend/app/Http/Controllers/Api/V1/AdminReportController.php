<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminReportController extends Controller
{
    public function show(Request $request, string $type): JsonResponse|StreamedResponse|Response
    {
        $from = $request->query('from');
        $to = $request->query('to');
        $status = trim((string) $request->query('status', ''));
        $search = trim((string) $request->query('search', ''));
        $export = $request->query('export');

        $applyDate = function ($q, string $col = 'created_at') use ($from, $to) {
            if ($from) {
                $q->whereDate($col, '>=', $from);
            }
            if ($to) {
                $q->whereDate($col, '<=', $to);
            }

            return $q;
        };

        $rows = match ($type) {
            'technicians' => $applyDate(
                DB::table('technician_profiles')
                    ->join('users', 'users.id', '=', 'technician_profiles.user_id')
                    ->whereNull('technician_profiles.deleted_at')
                    ->select('technician_profiles.id', 'users.name', 'users.email', 'users.mobile', 'technician_profiles.workshop_name', 'technician_profiles.city', 'technician_profiles.state', 'technician_profiles.verification_status', 'technician_profiles.created_at'),
                'technician_profiles.created_at',
            )->when($search !== '', fn ($q) => $q->where('technician_profiles.workshop_name', 'like', "%{$search}%"))->limit(500)->get(),

            'vendors' => $applyDate(
                DB::table('vendors')->whereNull('deleted_at')
                    ->select('id', 'vendor_code', 'full_name', 'shop_name', 'mobile', 'city', 'state', 'status', 'physical_visit_date', 'created_at'),
            )->when($search !== '', fn ($q) => $q->where('shop_name', 'like', "%{$search}%"))->limit(500)->get(),

            'inventory' => DB::table('warehouse_stock')
                ->join('parts', 'parts.id', '=', 'warehouse_stock.part_id')
                ->select('parts.part_number', 'parts.name', 'parts.brand', 'warehouse_stock.quantity_on_hand', 'warehouse_stock.quantity_reserved', 'warehouse_stock.quantity_damaged', 'warehouse_stock.reorder_level', 'warehouse_stock.average_cost_price', 'warehouse_stock.default_selling_price')
                ->when($search !== '', fn ($q) => $q->where('parts.part_number', 'like', "%{$search}%")->orWhere('parts.name', 'like', "%{$search}%"))
                ->limit(500)->get(),

            'stock-movements' => $applyDate(
                DB::table('stock_movements')
                    ->join('parts', 'parts.id', '=', 'stock_movements.part_id')
                    ->select('stock_movements.id', 'stock_movements.inventory_type', 'parts.part_number', 'stock_movements.movement_type', 'stock_movements.quantity_change', 'stock_movements.quantity_before', 'stock_movements.quantity_after', 'stock_movements.notes', 'stock_movements.created_at'),
                'stock_movements.created_at',
            )->orderByDesc('stock_movements.id')->limit(500)->get(),

            'parts-requests' => $applyDate(
                DB::table('parts_requests')
                    ->join('technician_profiles', 'technician_profiles.id', '=', 'parts_requests.technician_profile_id')
                    ->whereNull('parts_requests.deleted_at')
                    ->select('parts_requests.request_number', 'technician_profiles.workshop_name', 'parts_requests.equipment_name', 'parts_requests.category_name', 'parts_requests.subcategory_name', 'parts_requests.vehicle_brand_name', 'parts_requests.vehicle_model_name', 'parts_requests.urgency', 'parts_requests.status', 'parts_requests.created_at'),
                'parts_requests.created_at',
            )->limit(500)->get(),

            'quotations' => $applyDate(
                DB::table('quotations')->whereNull('deleted_at')
                    ->select('quotation_number', 'revision_number', 'subtotal', 'gst_total', 'courier_charges', 'discount_amount', 'grand_total', 'status', 'valid_until', 'created_at'),
            )->limit(500)->get(),

            'procurement' => $applyDate(
                DB::table('purchase_orders')
                    ->join('vendors', 'vendors.id', '=', 'purchase_orders.vendor_id')
                    ->whereNull('purchase_orders.deleted_at')
                    ->select('purchase_orders.po_number', 'vendors.shop_name', 'purchase_orders.subtotal', 'purchase_orders.gst_amount', 'purchase_orders.total_amount', 'purchase_orders.status', 'purchase_orders.ordered_date', 'purchase_orders.received_date'),
                'purchase_orders.created_at',
            )->limit(500)->get(),

            'orders' => $applyDate(
                DB::table('orders')
                    ->join('technician_profiles', 'technician_profiles.id', '=', 'orders.technician_profile_id')
                    ->whereNull('orders.deleted_at')
                    ->select('orders.order_number', 'technician_profiles.workshop_name', 'orders.subtotal', 'orders.gst_total', 'orders.courier_charges', 'orders.discount_amount', 'orders.grand_total', 'orders.payment_status', 'orders.status', 'orders.created_at'),
                'orders.created_at',
            )->when($status !== '', fn ($q) => $q->where('orders.status', $status))
                ->when($search !== '', fn ($q) => $q->where('orders.order_number', 'like', "%{$search}%")->orWhere('technician_profiles.workshop_name', 'like', "%{$search}%"))
                ->limit(500)->get(),

            'payments' => $applyDate(
                DB::table('payments')
                    ->join('orders', 'orders.id', '=', 'payments.order_id')
                    ->select('orders.order_number', 'payments.payment_method', 'payments.transaction_reference', 'payments.payment_date', 'payments.amount', 'payments.status', 'payments.verified_at'),
                'payments.created_at',
            )->limit(500)->get(),

            'invoices' => $applyDate(
                DB::table('invoices')
                    ->join('orders', 'orders.id', '=', 'invoices.order_id')
                    ->select('invoices.invoice_number', 'invoices.invoice_type', 'orders.order_number', 'invoices.invoice_date', 'invoices.subtotal', 'invoices.gst_total', 'invoices.grand_total', 'invoices.payment_status'),
                'invoices.created_at',
            )->limit(500)->get(),

            'shipments' => $applyDate(
                DB::table('shipments')
                    ->join('orders', 'orders.id', '=', 'shipments.order_id')
                    ->select('orders.order_number', 'shipments.courier_company', 'shipments.tracking_number', 'shipments.dispatch_date', 'shipments.actual_delivery_date', 'shipments.status'),
                'shipments.created_at',
            )->limit(500)->get(),

            'disputes' => $applyDate(
                DB::table('disputes')
                    ->join('orders', 'orders.id', '=', 'disputes.order_id')
                    ->whereNull('disputes.deleted_at')
                    ->select('disputes.dispute_number', 'orders.order_number', 'disputes.reason_type', 'disputes.status', 'disputes.admin_resolution_notes', 'disputes.created_at'),
                'disputes.created_at',
            )->limit(500)->get(),

            default => null,
        };

        if ($rows === null) {
            return response()->json(['success' => false, 'message' => 'Unknown report type.'], 404);
        }

        if ($export === 'csv') {
            $items = $rows->toArray();
            $filename = "partsphere-{$type}-report-".now()->format('Ymd-His').'.csv';

            return response()->streamDownload(function () use ($items) {
                $out = fopen('php://output', 'w');
                if (count($items) > 0) {
                    fputcsv($out, array_keys((array) $items[0]));
                    foreach ($items as $row) {
                        fputcsv($out, array_values((array) $row));
                    }
                }
                fclose($out);
            }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
        }

        if ($export === 'pdf') {
            $pdf = Pdf::loadView('pdf.report', [
                'type' => $type,
                'rows' => $rows->toArray(),
            ])->setPaper('a4', 'landscape');

            return $pdf->download("partsphere-{$type}-report-".now()->format('Ymd-His').'.pdf');
        }

        return response()->json([
            'success' => true,
            'message' => "Report '{$type}' generated.",
            'data' => $rows,
        ]);
    }
}
