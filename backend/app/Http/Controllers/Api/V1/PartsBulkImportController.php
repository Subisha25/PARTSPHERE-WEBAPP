<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Vendor;
use App\Models\VendorStock;
use App\Models\WarehouseStock;
use App\Services\AuditLogger;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class PartsBulkImportController extends Controller
{
    public const HEADERS = [
        'part_name',
        'category',
        'subcategory',
        'part_source',
        'supplier_id',
        'part_number',
        'brand',
        'compatible_equipment',
        'description',
        'condition',
        'quantity',
        'unit',
        'selling_price',
        'purchase_price',
        'gst_percent',
        'min_stock',
        'image_urls',
    ];

    public function __construct(private readonly StockService $stockService) {}

    public function downloadTemplate(): StreamedResponse
    {
        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Parts Import');

        foreach (self::HEADERS as $colIdx => $header) {
            $col = $colIdx + 1;
            $sheet->setCellValue([$col, 1], $header);
            $sheet->getStyle([$col, 1])->getFont()->setBold(true);
            $sheet->getColumnDimensionByColumn($col)->setWidth(20);
        }

        // Example row 1 (Our Stock)
        $sample1 = [
            'Sample Brake Pad Set',
            'Vehicles',
            'Braking System',
            'OUR_STOCK',
            '',
            'DEMO-BP-001',
            'Bosch',
            'Hyundai i20 2020-2024',
            'Ceramic front brake pad kit (delete sample rows before importing)',
            'NEW',
            '10',
            'Set',
            '2450',
            '1800',
            '18',
            '3',
            '',
        ];
        foreach ($sample1 as $colIdx => $val) {
            $sheet->setCellValue([$colIdx + 1, 2], $val);
        }

        // Instructions sheet
        $help = $spreadsheet->createSheet();
        $help->setTitle('Instructions');
        $lines = [
            ['PARTSPHERE Excel Bulk Import Guide'],
            ['Mandatory Columns', 'part_name, category, subcategory, description, condition, quantity, unit, selling_price'],
            ['part_source', 'Use OUR_STOCK (default) or SUPPLIER_STOCK. If SUPPLIER_STOCK, supplier_id (e.g. SUP-2026-XXXXX or numeric ID) of a VERIFIED supplier is required.'],
            ['condition', 'NEW, OEM_NEW, AFTERMARKET_NEW, REFURBISHED, USED_TESTED'],
            ['category / subcategory', 'New categories and subcategories are validated and automatically created when confirmed during import.'],
            ['image_urls', 'Optional comma-separated valid http(s) image URLs. Invalid URLs are flagged during preview and never silently ignored.'],
            ['Duplicate Check', 'Duplicate part_number within the same source/supplier is flagged and blocked from importing.'],
        ];
        foreach ($lines as $rowIdx => $cols) {
            foreach ($cols as $colIdx => $text) {
                $help->setCellValue([$colIdx + 1, $rowIdx + 1], $text);
            }
        }
        $help->getColumnDimension('A')->setWidth(24);
        $help->getColumnDimension('B')->setWidth(95);

        $spreadsheet->setActiveSheetIndex(0);

        return response()->streamDownload(function () use ($spreadsheet) {
            $writer = new Xlsx($spreadsheet);
            $writer->save('php://output');
        }, 'partsphere-parts-import-template.xlsx', [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    public function preview(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'max:10240', 'mimes:xlsx,xls,csv,txt'],
        ], [
            'file.mimes' => 'Upload a valid Excel (.xlsx, .xls) or CSV file.',
        ]);

        try {
            $spreadsheet = IOFactory::load($request->file('file')->getRealPath());
            $sheet = $spreadsheet->getActiveSheet();
            $rawRows = $sheet->toArray(null, true, true, false);
        } catch (Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Could not read Excel file: '.$e->getMessage(),
            ], 422);
        }

        if (count($rawRows) < 2) {
            return response()->json([
                'success' => false,
                'message' => 'The uploaded file contains no data rows.',
            ], 422);
        }

        $headerRow = array_map(fn ($h) => strtolower(trim((string) $h)), $rawRows[0]);
        $colMap = [];
        foreach (self::HEADERS as $key) {
            $idx = array_search($key, $headerRow, true);
            $colMap[$key] = $idx !== false ? $idx : null;
        }

        $missingHeaders = array_values(array_filter(
            ['part_name', 'category', 'subcategory', 'description', 'condition', 'quantity', 'unit', 'selling_price'],
            fn ($k) => $colMap[$k] === null,
        ));
        if ($missingHeaders) {
            return response()->json([
                'success' => false,
                'message' => 'Missing required column(s): '.implode(', ', $missingHeaders).'. Please use the downloaded template.',
            ], 422);
        }

        $previewRows = [];
        $seenPartKeys = [];
        $validCount = 0;
        $errorCount = 0;

        for ($r = 1; $r < count($rawRows); $r++) {
            $raw = $rawRows[$r];
            $excelRowNumber = $r + 1;

            // Skip completely blank rows
            $joined = trim(implode('', array_map(fn ($v) => (string) $v, $raw)));
            if ($joined === '') {
                continue;
            }

            $get = fn (string $k) => $colMap[$k] !== null ? trim((string) ($raw[$colMap[$k]] ?? '')) : '';

            $data = [
                'row_number' => $excelRowNumber,
                'part_name' => $get('part_name'),
                'category' => $get('category'),
                'subcategory' => $get('subcategory'),
                'part_source' => strtoupper($get('part_source') ?: 'OUR_STOCK'),
                'supplier_id' => $get('supplier_id'),
                'part_number' => $get('part_number'),
                'brand' => $get('brand'),
                'compatible_equipment' => $get('compatible_equipment'),
                'description' => $get('description'),
                'condition' => strtoupper($get('condition') ?: 'NEW'),
                'quantity' => $get('quantity'),
                'unit' => $get('unit') ?: 'Nos',
                'selling_price' => $get('selling_price'),
                'purchase_price' => $get('purchase_price'),
                'gst_percent' => $get('gst_percent'),
                'min_stock' => $get('min_stock') !== '' ? $get('min_stock') : '0',
                'image_urls' => $get('image_urls'),
            ];

            $errors = $this->validateImportRow($data, $seenPartKeys);

            if (empty($errors)) {
                $validCount++;
            } else {
                $errorCount++;
            }

            $previewRows[] = [
                ...$data,
                'is_valid' => empty($errors),
                'errors' => $errors,
            ];
        }

        return response()->json([
            'success' => true,
            'message' => "Preview ready: {$validCount} valid, {$errorCount} with errors.",
            'data' => [
                'total_rows' => count($previewRows),
                'valid_count' => $validCount,
                'error_count' => $errorCount,
                'rows' => $previewRows,
            ],
        ]);
    }

    public function confirm(Request $request): JsonResponse
    {
        $request->validate([
            'rows' => ['required', 'array', 'min:1', 'max:1000'],
        ]);

        $rows = $request->input('rows');
        $seenPartKeys = [];
        $imported = 0;
        $failed = [];

        foreach ($rows as $row) {
            if (! is_array($row)) {
                continue;
            }
            $rowNum = $row['row_number'] ?? '?';
            $normalized = [
                'row_number' => $rowNum,
                'part_name' => trim((string) ($row['part_name'] ?? '')),
                'category' => trim((string) ($row['category'] ?? '')),
                'subcategory' => trim((string) ($row['subcategory'] ?? '')),
                'part_source' => strtoupper(trim((string) ($row['part_source'] ?? 'OUR_STOCK'))),
                'supplier_id' => trim((string) ($row['supplier_id'] ?? '')),
                'part_number' => trim((string) ($row['part_number'] ?? '')),
                'brand' => trim((string) ($row['brand'] ?? '')),
                'compatible_equipment' => trim((string) ($row['compatible_equipment'] ?? '')),
                'description' => trim((string) ($row['description'] ?? '')),
                'condition' => strtoupper(trim((string) ($row['condition'] ?? 'NEW'))),
                'quantity' => (string) ($row['quantity'] ?? ''),
                'unit' => trim((string) ($row['unit'] ?? 'Nos')),
                'selling_price' => (string) ($row['selling_price'] ?? ''),
                'purchase_price' => (string) ($row['purchase_price'] ?? ''),
                'gst_percent' => (string) ($row['gst_percent'] ?? ''),
                'min_stock' => (string) ($row['min_stock'] ?? '0'),
                'image_urls' => trim((string) ($row['image_urls'] ?? '')),
            ];

            $errors = $this->validateImportRow($normalized, $seenPartKeys);
            if (! empty($errors)) {
                $failed[] = ['row_number' => $rowNum, 'part_name' => $normalized['part_name'], 'errors' => $errors];

                continue;
            }

            try {
                DB::transaction(function () use ($normalized, $request) {
                    // Resolve or create category & subcategory
                    $cat = PartCategory::withTrashed()->whereRaw('LOWER(name) = ?', [strtolower($normalized['category'])])->first();
                    if (! $cat) {
                        $cat = PartCategory::query()->create([
                            'parent_id' => null,
                            'name' => $normalized['category'],
                            'slug' => Str::slug($normalized['category']).'-'.strtolower(Str::random(4)),
                            'is_active' => true,
                        ]);
                    } elseif ($cat->trashed()) {
                        $cat->restore();
                    }

                    $sub = PartCategory::withTrashed()->whereRaw('LOWER(name) = ?', [strtolower($normalized['subcategory'])])->first();
                    if (! $sub) {
                        $sub = PartCategory::query()->create([
                            'parent_id' => $cat->id,
                            'name' => $normalized['subcategory'],
                            'slug' => Str::slug("{$cat->name}-{$normalized['subcategory']}").'-'.strtolower(Str::random(4)),
                            'is_active' => true,
                        ]);
                    } elseif ($sub->trashed()) {
                        $sub->restore();
                    }

                    $vendorId = null;
                    if ($normalized['part_source'] === 'SUPPLIER_STOCK') {
                        $vendor = $this->findVerifiedSupplier($normalized['supplier_id']);
                        $vendorId = $vendor?->id;
                    }

                    $images = [];
                    if ($normalized['image_urls'] !== '') {
                        foreach (array_filter(array_map('trim', explode(',', $normalized['image_urls']))) as $idx => $url) {
                            $images[] = [
                                'id' => Str::uuid()->toString(),
                                'external_url' => $url,
                                'original_name' => basename(parse_url($url, PHP_URL_PATH) ?: 'image.jpg'),
                                'mime_type' => 'image/jpeg',
                                'file_size' => 0,
                                'is_primary' => $idx === 0,
                            ];
                        }
                    }

                    $qty = (int) $normalized['quantity'];
                    $sellingPrice = (float) $normalized['selling_price'];
                    $purchasePrice = $normalized['purchase_price'] !== '' ? (float) $normalized['purchase_price'] : null;
                    $gst = $normalized['gst_percent'] !== '' ? (float) $normalized['gst_percent'] : 0.00;
                    $minStock = (int) ($normalized['min_stock'] !== '' ? $normalized['min_stock'] : 0);

                    $part = Part::query()->create([
                        'part_category_id' => $cat->id,
                        'category_name' => $cat->name,
                        'subcategory_id' => $sub->id,
                        'subcategory_name' => $sub->name,
                        'name' => $normalized['part_name'],
                        'brand' => $normalized['brand'] !== '' ? $normalized['brand'] : null,
                        'part_number' => $normalized['part_number'] !== '' ? $normalized['part_number'] : null,
                        'compatible_equipment' => $normalized['compatible_equipment'] !== '' ? $normalized['compatible_equipment'] : null,
                        'description' => $normalized['description'],
                        'condition_type' => $normalized['condition'],
                        'unit' => $normalized['unit'],
                        'selling_price' => $sellingPrice,
                        'purchase_price' => $purchasePrice,
                        'gst_rate' => $gst,
                        'vendor_id' => $vendorId,
                        'part_source' => $normalized['part_source'],
                        'min_stock_alert' => $minStock,
                        'stock_status' => $qty <= 0 ? 'OUT_OF_STOCK' : ($minStock > 0 && $qty <= $minStock ? 'LOW_STOCK' : 'IN_STOCK'),
                        'images' => $images ?: null,
                        'is_active' => $qty > 0,
                        'manually_disabled' => false,
                    ]);

                    if ($normalized['part_source'] === 'SUPPLIER_STOCK' && $vendorId) {
                        $this->stockService->adjustSupplierStock(
                            vendorId: $vendorId,
                            partId: $part->id,
                            quantityChange: $qty,
                            purchasePrice: $purchasePrice ?? 0,
                            reason: 'Imported via Excel bulk upload.',
                            movementType: 'ADJUSTMENT_IN',
                            actor: $request->user(),
                        );
                    } else {
                        if ($qty > 0) {
                            $ws = $this->stockService->receiveIntoWarehouse(
                                partId: $part->id,
                                quantity: $qty,
                                unitCost: $purchasePrice ?? $sellingPrice,
                                movementType: 'ADJUSTMENT_IN',
                                notes: 'Imported via Excel bulk upload.',
                                actor: $request->user(),
                            );
                            $ws->forceFill([
                                'default_selling_price' => $sellingPrice,
                                'reorder_level' => $minStock,
                            ])->save();
                        } else {
                            WarehouseStock::query()->create([
                                'part_id' => $part->id,
                                'quantity_on_hand' => 0,
                                'quantity_reserved' => 0,
                                'quantity_damaged' => 0,
                                'reorder_level' => $minStock,
                                'average_cost_price' => $purchasePrice ?? 0,
                                'default_selling_price' => $sellingPrice,
                                'updated_by' => $request->user()->id,
                            ]);
                            $this->stockService->syncPartStockStatus($part->id);
                        }
                    }
                });

                $imported++;
            } catch (Throwable $e) {
                $failed[] = ['row_number' => $rowNum, 'part_name' => $normalized['part_name'], 'errors' => [$e->getMessage()]];
            }
        }

        AuditLogger::log('PARTS_BULK_IMPORTED', 'catalogue', "Bulk Excel import completed: {$imported} imported, ".count($failed).' failed.', $request->user(), null, null, ['imported' => $imported, 'failed' => count($failed)], $request);

        return response()->json([
            'success' => true,
            'message' => "Import completed: {$imported} part(s) imported, ".count($failed).' failed.',
            'data' => [
                'imported_count' => $imported,
                'failed_count' => count($failed),
                'failed_rows' => $failed,
            ],
        ]);
    }

    private function validateImportRow(array $data, array &$seenPartKeys): array
    {
        $errors = [];
        if (strlen($data['part_name']) < 2) {
            $errors[] = 'Part name is required (min 2 chars).';
        }
        if (strlen($data['category']) < 2) {
            $errors[] = 'Category is required.';
        }
        if (strlen($data['subcategory']) < 2) {
            $errors[] = 'Subcategory is required.';
        }
        if (strlen($data['description']) < 5) {
            $errors[] = 'Description is required (min 5 chars).';
        }
        if (! in_array($data['part_source'], ['OUR_STOCK', 'SUPPLIER_STOCK'], true)) {
            $errors[] = "part_source must be OUR_STOCK or SUPPLIER_STOCK (got '{$data['part_source']}').";
        }
        $supplier = null;
        if ($data['part_source'] === 'SUPPLIER_STOCK') {
            if ($data['supplier_id'] === '') {
                $errors[] = 'supplier_id is required when part_source is SUPPLIER_STOCK.';
            } else {
                $supplier = $this->findVerifiedSupplier($data['supplier_id']);
                if (! $supplier) {
                    $errors[] = "Supplier '{$data['supplier_id']}' not found or not VERIFIED.";
                }
            }
        }

        $allowedConditions = ['NEW', 'OEM_NEW', 'AFTERMARKET_NEW', 'REFURBISHED', 'USED_TESTED'];
        if (! in_array($data['condition'], $allowedConditions, true)) {
            $errors[] = "Invalid condition '{$data['condition']}'. Use: ".implode(', ', $allowedConditions).'.';
        }

        if ($data['quantity'] === '' || ! is_numeric($data['quantity']) || (int) $data['quantity'] != $data['quantity'] || (int) $data['quantity'] < 0) {
            $errors[] = 'Quantity must be a non-negative whole number.';
        }
        if ($data['selling_price'] === '' || ! is_numeric($data['selling_price']) || (float) $data['selling_price'] < 0) {
            $errors[] = 'Selling price must be a non-negative number.';
        }
        if ($data['purchase_price'] !== '' && (! is_numeric($data['purchase_price']) || (float) $data['purchase_price'] < 0)) {
            $errors[] = 'Purchase price must be a non-negative number.';
        }
        if ($data['gst_percent'] !== '' && (! is_numeric($data['gst_percent']) || (float) $data['gst_percent'] < 0 || (float) $data['gst_percent'] > 28)) {
            $errors[] = 'GST percent must be between 0 and 28.';
        }

        // Duplicate category/subcategory conflict check
        if ($data['category'] !== '' && $data['subcategory'] !== '') {
            $existingSub = PartCategory::query()->whereRaw('LOWER(name) = ?', [strtolower($data['subcategory'])])->first();
            if ($existingSub && $existingSub->parent_id !== null) {
                $parentName = PartCategory::query()->whereKey($existingSub->parent_id)->value('name');
                if ($parentName && strtolower($parentName) !== strtolower($data['category'])) {
                    $errors[] = "Subcategory '{$data['subcategory']}' already belongs to category '{$parentName}', not '{$data['category']}'.";
                }
            }
        }

        // Duplicate part number within same source / supplier
        if ($data['part_number'] !== '') {
            $key = strtolower($data['part_source'].'|'.($supplier?->id ?? '0').'|'.$data['part_number']);
            if (isset($seenPartKeys[$key])) {
                $errors[] = "Duplicate part number '{$data['part_number']}' found inside the uploaded Excel file.";
            } else {
                $seenPartKeys[$key] = true;
            }
            $dupDb = Part::query()
                ->where('part_number', $data['part_number'])
                ->where('part_source', $data['part_source']);
            if ($supplier) {
                $dupDb->where('vendor_id', $supplier->id);
            }
            if ($dupDb->exists()) {
                $errors[] = "Part number '{$data['part_number']}' already exists in catalogue for this source.";
            }
        }

        // Validate image URLs explicitly (never silently ignore invalid URLs)
        if ($data['image_urls'] !== '') {
            foreach (array_filter(array_map('trim', explode(',', $data['image_urls']))) as $url) {
                if (! filter_var($url, FILTER_VALIDATE_URL) || ! preg_match('#^https?://#i', $url)) {
                    $errors[] = "Invalid image URL: '{$url}'. Must start with http:// or https://.";
                }
            }
        }

        return $errors;
    }

    private function findVerifiedSupplier(string $identifier): ?Vendor
    {
        $q = Vendor::query()->where('status', 'VERIFIED');
        if (ctype_digit($identifier)) {
            $q->where('id', (int) $identifier);
        } else {
            $q->where('vendor_code', $identifier);
        }

        return $q->first();
    }
}
