import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeftRight, Boxes, RefreshCw, Search, Warehouse } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Input, Modal, Select, StatusBadge, Textarea, useToast } from '../components/ui';

type StockTab = 'warehouse' | 'supplier' | 'movements' | 'alerts';

interface PartRow {
  id: number;
  name: string;
  part_number: string | null;
  category_name: string;
  subcategory_name: string | null;
  part_source: 'OUR_STOCK' | 'SUPPLIER_STOCK';
  brand: string | null;
  unit: string;
  selling_price: number;
  purchase_price: number | null;
  available_stock: number;
  quantity_on_hand: number;
  quantity_reserved: number;
  quantity_damaged: number;
  stock_status: string;
  is_active: boolean;
  supplier?: { id: number; supplier_code: string; shop_name: string; status: string } | null;
}

interface MovementRow {
  id: number;
  inventory_type: string;
  movement_type: string;
  quantity_change: number;
  quantity_before: number;
  quantity_after: number;
  notes: string | null;
  created_at: string;
  part?: { part_number: string | null; name: string; category_name?: string | null };
  vendor?: { shop_name: string } | null;
}

export function AdminStockManagementPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const activeTab: StockTab =
    initialTab === 'supplier' || initialTab === 'movements' || initialTab === 'alerts'
      ? initialTab
      : 'warehouse';

  const [parts, setParts] = useState<PartRow[]>([]);
  const [movements, setMovements] = useState<MovementRow[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add / Adjust Stock modal
  const [stockPart, setStockPart] = useState<PartRow | null>(null);
  const [stockForm, setStockForm] = useState({
    mode: 'ADD' as 'ADD' | 'REDUCE' | 'DAMAGED',
    quantity: '1',
    unit_cost: '0',
    reason: '',
  });
  const [savingStock, setSavingStock] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, mRes] = await Promise.all([
        api.get<ApiResponse<PartRow[]>>('/admin/sphere-parts', { params: { per_page: 100 } }),
        api.get<ApiResponse<MovementRow[]>>('/admin/inventory/movements'),
      ]);
      setParts(pRes.data.data ?? []);
      setMovements(mRes.data.data ?? []);
    } catch (err) {
      setError(extractApiError(err, 'Could not load stock data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleStockUpdate = async () => {
    if (!stockPart || savingStock) return;
    const qty = Number(stockForm.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      setError('Enter a valid whole quantity of at least 1.');
      return;
    }
    if (stockForm.reason.trim().length < 3) {
      setError('Enter a clear reason for this stock update (min 3 characters).');
      return;
    }
    setSavingStock(true);
    setError(null);
    try {
      await api.post(`/admin/sphere-parts/${stockPart.id}/stock`, {
        mode: stockForm.mode,
        quantity: qty,
        unit_cost: Number(stockForm.unit_cost || 0),
        reason: stockForm.reason.trim(),
      });
      showToast('success', 'Stock Updated', `${stockPart.name} saved and recalculated.`);
      setStockPart(null);
      await load();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update stock.'));
    } finally {
      setSavingStock(false);
    }
  };

  const categories = useMemo(
    () => Array.from(new Set(parts.map((p) => p.category_name).filter(Boolean))).sort(),
    [parts],
  );

  const q = search.trim().toLowerCase();
  const matchesFilter = (p: PartRow) =>
    (!categoryFilter || p.category_name === categoryFilter) &&
    (!q ||
      p.name.toLowerCase().includes(q) ||
      (p.part_number ?? '').toLowerCase().includes(q) ||
      p.category_name.toLowerCase().includes(q) ||
      (p.subcategory_name ?? '').toLowerCase().includes(q) ||
      (p.supplier?.shop_name ?? '').toLowerCase().includes(q) ||
      (p.supplier?.supplier_code ?? '').toLowerCase().includes(q));

  const warehouseRows = useMemo(
    () => parts.filter((p) => p.part_source === 'OUR_STOCK' && matchesFilter(p)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [parts, search, categoryFilter],
  );

  const supplierRows = useMemo(
    () => parts.filter((p) => p.part_source === 'SUPPLIER_STOCK' && matchesFilter(p)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [parts, search, categoryFilter],
  );

  const alertRows = useMemo(
    () => parts.filter((p) => p.stock_status === 'OUT_OF_STOCK' && matchesFilter(p)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [parts, search, categoryFilter],
  );

  const movementRows = useMemo(
    () =>
      movements.filter(
        (m) =>
          !q ||
          (m.part?.name ?? '').toLowerCase().includes(q) ||
          (m.part?.part_number ?? '').toLowerCase().includes(q) ||
          (m.notes ?? '').toLowerCase().includes(q) ||
          m.movement_type.toLowerCase().includes(q),
      ),
    [movements, q],
  );

  const setTab = (tab: StockTab) => setSearchParams({ tab });

  const openAdjustModal = (r: PartRow) => {
    setStockPart(r);
    setStockForm({
      mode: 'ADD',
      quantity: '1',
      unit_cost: String(r.purchase_price ?? 0),
      reason: '',
    });
    setError(null);
  };

  const partColumns = (includeSupplier: boolean) => [
    {
      key: 'part',
      header: 'Part',
      render: (r: PartRow) => (
        <div>
          <p className="text-xs font-bold text-[#102A35]">{r.name}</p>
          <p className="text-[11px] font-mono text-[#5A6B7C]">{r.part_number || 'No SKU'}{r.brand ? ` • ${r.brand}` : ''}</p>
        </div>
      ),
    },
    {
      key: 'cat',
      header: 'Category / Subcategory',
      render: (r: PartRow) => (
        <div className="text-xs">
          <p className="font-medium text-[#102A35]">{r.category_name}</p>
          <p className="text-[#8292A1]">{r.subcategory_name || '—'}</p>
        </div>
      ),
    },
    ...(includeSupplier
      ? [
          {
            key: 'sup',
            header: 'Supplier',
            render: (r: PartRow) =>
              r.part_source === 'SUPPLIER_STOCK' ? (
                <div className="text-xs">
                  <p className="font-semibold text-[#102A35]">{r.supplier?.shop_name || 'Supplier'}</p>
                  <p className="text-[10px] font-mono text-[#147D72]">{r.supplier?.supplier_code || ''}</p>
                </div>
              ) : (
                <Badge variant="petrol">Warehouse</Badge>
              ),
          },
        ]
      : []),
    {
      key: 'on_hand',
      header: 'Physical / Reserved',
      render: (r: PartRow) =>
        r.part_source === 'OUR_STOCK' ? (
          <div className="text-xs font-mono">
            <p className="text-[#102A35]">On-hand: <strong>{r.quantity_on_hand}</strong></p>
            <p className="text-[#5A6B7C]">Res: {r.quantity_reserved}{r.quantity_damaged > 0 ? ` • Dmg: ${r.quantity_damaged}` : ''}</p>
          </div>
        ) : (
          <span className="text-[11px] text-[#5A6B7C]">Supplier-held</span>
        ),
    },
    {
      key: 'qty',
      header: 'Available Qty',
      render: (r: PartRow) => (
        <div className="text-xs">
          <span className="font-mono font-bold text-[#102A35]">
            {r.available_stock} {r.unit}
          </span>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Selling Price',
      render: (r: PartRow) => <span className="font-mono text-xs">{formatCurrency(r.selling_price)}</span>,
    },
    {
      key: 'status',
      header: 'Stock Status',
      render: (r: PartRow) => <StatusBadge status={r.stock_status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (r: PartRow) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => openAdjustModal(r)}
          leftIcon={<Boxes className="h-3.5 w-3.5 text-[#147D72]" />}
        >
          Add / Adjust Stock
        </Button>
      ),
    },
  ];

  const tabs: Array<{ key: StockTab; label: string; count: number; Icon: typeof Warehouse }> = [
    { key: 'warehouse', label: 'Warehouse Stock', count: parts.filter((p) => p.part_source === 'OUR_STOCK').length, Icon: Warehouse },
    { key: 'supplier', label: 'Supplier Stock', count: parts.filter((p) => p.part_source === 'SUPPLIER_STOCK').length, Icon: Boxes },
    { key: 'movements', label: 'Stock Movements', count: movements.length, Icon: ArrowLeftRight },
    { key: 'alerts', label: 'Out of Stock', count: parts.filter((p) => p.stock_status === 'OUT_OF_STOCK').length, Icon: AlertTriangle },
  ];

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <Warehouse className="h-5 w-5 text-[#147D72]" />
              Stock Management
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Warehouse Stock (physical − reserved − damaged) and Supplier Stock are tracked separately.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        </div>

        {/* Unified 4-tab bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl border border-[#E2EAE6] bg-white p-1 gap-1">
            {tabs.map((t) => {
              const Icon = t.Icon;
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${active ? 'bg-[#35B7A1] text-[#08161C]' : 'bg-[#F4F7F5] text-[#5A6B7C]'}`}>
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeTab !== 'movements' && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border border-[#CBD8D2] bg-white px-3 py-1.5 text-xs text-[#243447]"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#8292A1] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search part, SKU, supplier..."
                className="rounded-lg border border-[#CBD8D2] bg-white pl-8 pr-3 py-1.5 text-xs w-56 focus:outline-none focus:border-[#147D72]"
              />
            </div>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {activeTab === 'warehouse' && (
          <DataTable
            data={warehouseRows}
            rowKey={(r) => r.id}
            loading={loading}
            emptyTitle="No Warehouse Stock records"
            columns={partColumns(false)}
          />
        )}

        {activeTab === 'supplier' && (
          <DataTable
            data={supplierRows}
            rowKey={(r) => r.id}
            loading={loading}
            emptyTitle="No Supplier Stock records"
            columns={partColumns(true)}
          />
        )}

        {activeTab === 'alerts' && (
          <DataTable
            data={alertRows}
            rowKey={(r) => r.id}
            loading={loading}
            emptyTitle="No low stock or out-of-stock alerts"
            columns={partColumns(true)}
          />
        )}

        {activeTab === 'movements' && (
          <DataTable
            data={movementRows}
            rowKey={(r) => r.id}
            loading={loading}
            emptyTitle="No stock movements recorded yet"
            columns={[
              {
                key: 'part',
                header: 'Part',
                render: (r) => (
                  <div>
                    <p className="text-xs font-semibold text-[#102A35]">{r.part?.name || '—'}</p>
                    <p className="text-[11px] font-mono text-[#8292A1]">{r.part?.part_number || '—'}</p>
                  </div>
                ),
              },
              {
                key: 'src',
                header: 'Ledger',
                render: (r) => {
                  const isSup = r.inventory_type === 'VENDOR_AVAILABLE_STOCK' || r.inventory_type === 'VENDOR_STOCK';
                  return (
                    <Badge variant={isSup ? 'champagne' : 'petrol'}>
                      {isSup ? 'Supplier Stock' : 'Warehouse Stock'}
                    </Badge>
                  );
                },
              },
              { key: 'type', header: 'Movement', render: (r) => <StatusBadge status={r.movement_type} /> },
              {
                key: 'chg',
                header: 'Change',
                render: (r) => (
                  <span className={`font-mono text-xs font-bold ${r.quantity_change >= 0 ? 'text-[#147D72]' : 'text-[#B42318]'}`}>
                    {r.quantity_change > 0 ? `+${r.quantity_change}` : r.quantity_change} ({r.quantity_before} → {r.quantity_after})
                  </span>
                ),
              },
              { key: 'notes', header: 'Notes', render: (r) => <span className="text-xs text-[#5A6B7C]">{r.notes || '—'}</span> },
              { key: 'dt', header: 'Date', render: (r) => <span className="font-mono text-xs">{formatDateTime(r.created_at)}</span> },
            ]}
          />
        )}
      </div>

      {/* Add / Adjust Stock Modal */}
      <Modal
        open={Boolean(stockPart)}
        onClose={() => !savingStock && setStockPart(null)}
        title={`Add / Adjust Stock: ${stockPart?.name ?? ''}`}
        description={
          stockPart?.part_source === 'SUPPLIER_STOCK'
            ? `Updates Supplier Stock ONLY (${stockPart.supplier?.shop_name ?? 'Supplier'}). Current available: ${stockPart.available_stock} ${stockPart.unit}.`
            : `Updates Warehouse Stock (Our Stock). Current physical: ${stockPart?.quantity_on_hand ?? 0}, reserved: ${stockPart?.quantity_reserved ?? 0}, available: ${stockPart?.available_stock ?? 0} ${stockPart?.unit ?? ''}.`
        }
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setStockPart(null)} disabled={savingStock}>Cancel</Button>
            <Button variant="secondary" isLoading={savingStock} onClick={() => void handleStockUpdate()}>Save Stock Update</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Select
            label="Action"
            value={stockForm.mode}
            onChange={(e) => setStockForm({ ...stockForm, mode: e.target.value as 'ADD' | 'REDUCE' | 'DAMAGED' })}
            options={[
              { value: 'ADD', label: 'Add Stock (+)' },
              { value: 'REDUCE', label: 'Reduce Stock (-)' },
              ...(stockPart?.part_source === 'OUR_STOCK' ? [{ value: 'DAMAGED', label: 'Mark Damaged (-)' }] : []),
            ]}
          />
          <Input
            label="Quantity"
            type="number"
            min={1}
            required
            value={stockForm.quantity}
            onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
          />
          {stockForm.mode === 'ADD' && (
            <Input
              label="Unit Cost (₹)"
              type="number"
              min={0}
              step="0.01"
              value={stockForm.unit_cost}
              onChange={(e) => setStockForm({ ...stockForm, unit_cost: e.target.value })}
            />
          )}
          <Textarea
            label="Reason"
            required
            placeholder="e.g. Initial stock received from purchase"
            value={stockForm.reason}
            onChange={(e) => setStockForm({ ...stockForm, reason: e.target.value })}
          />
        </div>
      </Modal>
    </AppLayout>
  );
}
