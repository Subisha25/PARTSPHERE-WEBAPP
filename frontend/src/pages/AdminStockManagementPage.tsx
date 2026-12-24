import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeftRight, Boxes, RefreshCw, Search, Warehouse } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, StatusBadge } from '../components/ui';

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
  available_quantity: number;
  stock_status: string;
  min_stock_alert: number;
  is_active: boolean;
  supplier_name?: string | null;
  supplier_code?: string | null;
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
}

export function AdminStockManagementPage() {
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
      (p.supplier_name ?? '').toLowerCase().includes(q));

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
    () => parts.filter((p) => (p.stock_status === 'LOW_STOCK' || p.stock_status === 'OUT_OF_STOCK') && matchesFilter(p)),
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
                  <p className="font-semibold text-[#102A35]">{r.supplier_name || 'Supplier'}</p>
                  <p className="text-[10px] font-mono text-[#147D72]">{r.supplier_code || ''}</p>
                </div>
              ) : (
                <Badge variant="petrol">Warehouse</Badge>
              ),
          },
        ]
      : []),
    {
      key: 'qty',
      header: 'Available Qty',
      render: (r: PartRow) => (
        <span className="font-mono text-xs font-bold text-[#102A35]">
          {r.available_quantity} {r.unit}
        </span>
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
  ];

  const tabs: Array<{ key: StockTab; label: string; count: number; Icon: typeof Warehouse }> = [
    { key: 'warehouse', label: 'Warehouse Stock', count: parts.filter((p) => p.part_source === 'OUR_STOCK').length, Icon: Warehouse },
    { key: 'supplier', label: 'Supplier Stock', count: parts.filter((p) => p.part_source === 'SUPPLIER_STOCK').length, Icon: Boxes },
    { key: 'movements', label: 'Stock Movements', count: movements.length, Icon: ArrowLeftRight },
    { key: 'alerts', label: 'Low Stock / Out of Stock', count: parts.filter((p) => p.stock_status === 'LOW_STOCK' || p.stock_status === 'OUT_OF_STOCK').length, Icon: AlertTriangle },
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
              Warehouse Stock and Supplier Stock are tracked separately and never combined.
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
                render: (r) => (
                  <Badge variant={r.inventory_type === 'VENDOR_STOCK' ? 'champagne' : 'petrol'}>
                    {r.inventory_type === 'VENDOR_STOCK' ? 'Supplier Stock' : 'Warehouse Stock'}
                  </Badge>
                ),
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
    </AppLayout>
  );
}
