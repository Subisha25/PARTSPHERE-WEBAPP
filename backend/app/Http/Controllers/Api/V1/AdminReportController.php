<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminReportController extends Controller
{
    public function show(Request $request, string $type): JsonResponse|StreamedResponse|Response
    {
        $from = $request->query('from');
        $to = $request->query('to');
        $status = trim((string) $request->query('status', ''));
        $paymentStatus = strtoupper(trim((string) $request->query('payment_status', '')));
        $search = trim((string) $request->query('search', ''));
        $gstFilter = strtolower(trim((string) $request->query('gst_filter', 'all'))); // all | gst | non_gst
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

        if ($type === 'invoices') {
            return $this->handleInvoicesReport($from, $to, $paymentStatus !== '' ? $paymentStatus : $status, $search, $gstFilter, $export);
        }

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
                ->select('parts.part_number', 'parts.name', 'parts.brand', 'warehouse_stock.quantity_on_hand', 'warehouse_stock.quantity_reserved', 'warehouse_stock.quantity_damaged', 'warehouse_stock.average_cost_price', 'warehouse_stock.default_selling_price')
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
                    ->select('parts_requests.request_number', 'technician_profiles.workshop_name', 'parts_requests.equipment_name', 'parts_requests.category_name', 'parts_requests.brand', 'parts_requests.urgency', 'parts_requests.status', 'parts_requests.created_at'),
                'parts_requests.created_at',
            )->limit(500)->get(),

            'quotations' => $applyDate(
                DB::table('quotations')->whereNull('deleted_at')
                    ->select('quotation_number', 'revision_number', 'subtotal', 'gst_applicable', 'gst_total', 'courier_charges', 'discount_amount', 'grand_total', 'status', 'valid_until', 'created_at'),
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
                    ->select('orders.order_number', 'technician_profiles.workshop_name', 'orders.subtotal', 'orders.gst_applicable', 'orders.gst_total', 'orders.courier_charges', 'orders.discount_amount', 'orders.grand_total', 'orders.payment_status', 'orders.status', 'orders.created_at'),
                'orders.created_at',
            )->when($status !== '', function ($q) use ($status) {
                if ($status === 'DELIVERED') {
                    return $q->where('orders.status', 'DELIVERED')->where(fn ($sub) => $sub->whereNull('orders.payment_status')->orWhere('orders.payment_status', '!=', 'SUCCESS'));
                }
                if ($status === 'COMPLETED') {
                    return $q->whereIn('orders.status', ['DELIVERED', 'COMPLETED'])->where('orders.payment_status', 'SUCCESS');
                }
                return $q->where('orders.status', $status);
            })
                ->when($paymentStatus !== '', fn ($q) => $q->where('orders.payment_status', $paymentStatus))
                ->when($search !== '', fn ($q) => $q->where('orders.order_number', 'like', "%{$search}%")->orWhere('technician_profiles.workshop_name', 'like', "%{$search}%"))
                ->limit(500)->get(),

            'payments' => $applyDate(
                DB::table('payments')
                    ->join('orders', 'orders.id', '=', 'payments.order_id')
                    ->select('orders.order_number', 'payments.payment_method', 'payments.transaction_reference', 'payments.payment_date', 'payments.amount', 'payments.status', 'payments.verified_at'),
                'payments.created_at',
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
            $filename = "vrepair-{$type}-report-".now()->format('Ymd-His').'.csv';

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

            return $pdf->download("vrepair-{$type}-report-".now()->format('Ymd-His').'.pdf');
        }

        return response()->json([
            'success' => true,
            'message' => "Report '{$type}' generated.",
            'data' => $rows,
        ]);
    }

    private function handleInvoicesReport(
        ?string $from,
        ?string $to,
        string $status,
        string $search,
        string $gstFilter,
        ?string $export,
    ): JsonResponse|StreamedResponse|Response {
        $q = Invoice::query()
            ->with(['order.items', 'items', 'technicianProfile.user:id,name'])
            ->latest('id');

        if ($from) {
            $q->whereDate('invoice_date', '>=', $from);
        }
        if ($to) {
            $q->whereDate('invoice_date', '<=', $to);
        }
        if ($status !== '') {
            $q->where('payment_status', $status);
        }
        if ($gstFilter === 'gst') {
            $q->where('gst_applicable', true);
        } elseif ($gstFilter === 'non_gst') {
            $q->where('gst_applicable', false);
        }
        if ($search !== '') {
            $q->where(function ($sub) use ($search) {
                $sub->where('invoice_number', 'like', "%{$search}%")
                    ->orWhereHas('order', fn ($oq) => $oq->where('order_number', 'like', "%{$search}%"))
                    ->orWhereHas('technicianProfile', function ($tp) use ($search) {
                        $tp->where('workshop_name', 'like', "%{$search}%")
                            ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
                    });
            });
        }

        $invoices = $q->limit(1000)->get();

        // Build flattened line-item rows AND accurate invoice-level summary (no double counting!)
        $exportRows = [];
        $summarySubtotal = 0.0;
        $summaryGst = 0.0;
        $summaryCourier = 0.0;
        $summaryDiscount = 0.0;
        $summaryGrand = 0.0;
        $gstCount = 0;
        $nonGstCount = 0;

        foreach ($invoices as $inv) {
            $gstOn = (bool) ($inv->gst_applicable ?? ((float) $inv->gst_total > 0));
            if ($gstOn) {
                $gstCount++;
            } else {
                $nonGstCount++;
            }

            $invSubtotal = round((float) $inv->subtotal, 2);
            $invGst = $gstOn ? round((float) $inv->gst_total, 2) : 0.0;
            $invCourier = round((float) $inv->courier_charges, 2);
            $invDiscount = round((float) $inv->discount_amount, 2);
            $invGrand = round((float) $inv->grand_total, 2);

            $summarySubtotal += $invSubtotal;
            $summaryGst += $invGst;
            $summaryCourier += $invCourier;
            $summaryDiscount += $invDiscount;
            $summaryGrand += $invGrand;

            $techName = (string) ($inv->buyer_snapshot['name'] ?? $inv->technicianProfile?->user?->name ?? $inv->technicianProfile?->workshop_name ?? '');
            $techGstin = trim((string) ($inv->gstin ?: ($inv->buyer_snapshot['gstin'] ?? ($inv->technicianProfile?->gstin ?? ''))));
            $orderItems = $inv->order?->items ?? collect();

            $lineCount = max(1, $inv->items->count());
            for ($i = 0; $i < $lineCount; $i++) {
                $item = $inv->items->get($i);
                $oi = $orderItems->get($i);
                $partName = (string) ($oi?->part_name ?? $item?->description ?? '');
                $brand = (string) ($oi?->brand ?? '');
                $qty = (int) ($item?->quantity ?? $oi?->quantity ?? 0);
                $unitPrice = round((float) ($item?->unit_price ?? $oi?->unit_price ?? 0), 2);
                $lineSubtotal = round($qty * $unitPrice, 2);
                $gstPct = $gstOn ? round((float) ($item?->gst_rate ?? $oi?->gst_rate ?? 0), 2) : 0.0;
                $gstAmt = $gstOn ? round((float) ($item?->gst_amount ?? $oi?->gst_amount ?? 0), 2) : 0.0;

                // Show order-level charges & grand total on first line of each invoice to match PDFs cleanly
                $exportRows[] = [
                    'invoice_number' => $inv->invoice_number,
                    'order_id' => $inv->order?->order_number ?? '',
                    'technician_name' => $techName,
                    'technician_gstin' => $techGstin !== '' ? $techGstin : '',
                    'invoice_date' => $inv->invoice_date?->toDateString() ?? '',
                    'part_name' => $partName,
                    'brand' => $brand,
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                    'subtotal' => $i === 0 ? $invSubtotal : $lineSubtotal,
                    'gst_applicable' => $gstOn ? 'Yes' : 'No',
                    'gst_percentage' => $gstPct,
                    'gst_amount' => $gstAmt,
                    'courier_charges' => $i === 0 ? $invCourier : 0.0,
                    'discount' => $i === 0 ? $invDiscount : 0.0,
                    'grand_total' => $i === 0 ? $invGrand : 0.0,
                    'payment_status' => $inv->payment_status,
                    'invoice_type' => $gstOn ? 'GST' : 'Non-GST',
                ];
            }
        }

        $summary = [
            'invoice_count' => $invoices->count(),
            'gst_count' => $gstCount,
            'non_gst_count' => $nonGstCount,
            'total_subtotal' => round($summarySubtotal, 2),
            'total_gst' => round($summaryGst, 2),
            'total_courier' => round($summaryCourier, 2),
            'total_discount' => round($summaryDiscount, 2),
            'total_grand_total' => round($summaryGrand, 2),
        ];

        $headers = [
            'Invoice Number',
            'Order ID',
            'Technician Name',
            'Technician GSTIN',
            'Invoice Date',
            'Part Name',
            'Brand',
            'Quantity',
            'Unit Price',
            'Subtotal',
            'GST Applicable',
            'GST Percentage',
            'GST Amount',
            'Courier Charges',
            'Discount',
            'Grand Total',
            'Payment Status',
            'Invoice Type',
        ];

        if ($export === 'xlsx') {
            $spreadsheet = new Spreadsheet;
            $sheet = $spreadsheet->getActiveSheet();
            $sheet->setTitle('VRepair Invoices');

            $sheet->fromArray($headers, null, 'A1');
            $sheet->getStyle('A1:R1')->applyFromArray([
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF'], 'size' => 10],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '102A35']],
                'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
            ]);

            $rIdx = 2;
            foreach ($exportRows as $row) {
                $sheet->fromArray(array_values($row), null, "A{$rIdx}");
                $rIdx++;
            }

            // Summary / Totals row matching database & PDFs exactly (unique invoices!)
            $sheet->setCellValue("A{$rIdx}", "TOTAL ({$summary['invoice_count']} invoice(s))");
            $sheet->setCellValue("J{$rIdx}", $summary['total_subtotal']);
            $sheet->setCellValue("M{$rIdx}", $summary['total_gst']);
            $sheet->setCellValue("N{$rIdx}", $summary['total_courier']);
            $sheet->setCellValue("O{$rIdx}", $summary['total_discount']);
            $sheet->setCellValue("P{$rIdx}", $summary['total_grand_total']);
            $sheet->getStyle("A{$rIdx}:R{$rIdx}")->applyFromArray([
                'font' => ['bold' => true, 'color' => ['rgb' => '102A35']],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'E8F4F2']],
            ]);

            foreach (['I', 'J', 'M', 'N', 'O', 'P'] as $col) {
                $sheet->getStyle("{$col}2:{$col}{$rIdx}")->getNumberFormat()->setFormatCode('#,##0.00');
            }
            foreach (range('A', 'R') as $col) {
                $sheet->getColumnDimension($col)->setAutoSize(true);
            }

            $uniqueOrderNos = $invoices
                ->map(fn ($inv) => trim((string) ($inv->order?->order_number ?? '')))
                ->filter()
                ->unique()
                ->values();
            $baseExportName = $uniqueOrderNos->count() === 1
                ? (preg_replace('/[^A-Za-z0-9._-]+/', '-', $uniqueOrderNos->first()) ?: 'VRepair-Invoice-Report-'.now()->format('Y-m-d'))
                : 'VRepair-Invoice-Report-'.now()->format('Y-m-d');

            $filename = "{$baseExportName}.xlsx";
            $writer = new Xlsx($spreadsheet);

            return response()->streamDownload(function () use ($writer) {
                $writer->save('php://output');
            }, $filename, [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            ]);
        }

        if ($export === 'csv') {
            $uniqueOrderNos = $invoices
                ->map(fn ($inv) => trim((string) ($inv->order?->order_number ?? '')))
                ->filter()
                ->unique()
                ->values();
            $baseExportName = $uniqueOrderNos->count() === 1
                ? (preg_replace('/[^A-Za-z0-9._-]+/', '-', $uniqueOrderNos->first()) ?: 'VRepair-Invoice-Report-'.now()->format('Y-m-d'))
                : 'VRepair-Invoice-Report-'.now()->format('Y-m-d');
            $filename = "{$baseExportName}.csv";

            return response()->streamDownload(function () use ($headers, $exportRows) {
                $out = fopen('php://output', 'w');
                fputcsv($out, $headers);
                foreach ($exportRows as $row) {
                    fputcsv($out, array_values($row));
                }
                fclose($out);
            }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
        }

        if ($export === 'pdf') {
            $uniqueOrderNos = $invoices
                ->map(fn ($inv) => trim((string) ($inv->order?->order_number ?? '')))
                ->filter()
                ->unique()
                ->values();
            $baseExportName = $uniqueOrderNos->count() === 1
                ? (preg_replace('/[^A-Za-z0-9._-]+/', '-', $uniqueOrderNos->first()) ?: 'VRepair-Invoice-Report-'.now()->format('Y-m-d'))
                : 'VRepair-Invoice-Report-'.now()->format('Y-m-d');
            $pdf = Pdf::loadView('pdf.report', [
                'type' => "invoices ({$gstFilter})",
                'rows' => $exportRows,
            ])->setPaper('a4', 'landscape');

            return $pdf->download("{$baseExportName}.pdf");
        }

        return response()->json([
            'success' => true,
            'message' => 'Invoice report generated.',
            'data' => $exportRows,
            'meta' => ['summary' => $summary, 'gst_filter' => $gstFilter],
        ]);
    }
}
