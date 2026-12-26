import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FolderTree, Layers, Package, Search } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, Card, CardContent, EmptyState } from '../components/ui';

interface SubNode {
  id: number;
  parent_id: number;
  name: string;
  is_active: boolean;
}

interface CatNode {
  id: number;
  name: string;
  is_active: boolean;
  subcategories: SubNode[];
}

interface ActivePart {
  id: number;
  name: string;
  part_number: string | null;
  category_name: string;
  subcategory_name: string | null;
  brand: string | null;
  condition_type: string;
  selling_price: number;
  available_quantity: number;
  unit: string;
  stock_status: string;
}

/**
 * Strictly READ-ONLY Parts Catalogue for Technicians (Categories -> Subcategories -> Active Parts).
 * Technicians cannot create, edit, or delete master data.
 */
export function TechnicianCataloguePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: 'categories' | 'subcategories' | 'parts' =
    tabParam === 'categories' || tabParam === 'subcategories' ? tabParam : 'parts';

  const [tree, setTree] = useState<CatNode[]>([]);
  const [parts, setParts] = useState<ActivePart[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get<ApiResponse<CatNode[]>>('/categories/tree'),
      api.get<ApiResponse<ActivePart[]>>('/technician/catalogue/active'),
    ])
      .then(([catRes, partRes]) => {
        if (!active) return;
        setTree(catRes.data.data ?? []);
        setParts(partRes.data.data ?? []);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Failed to load parts catalogue.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allSubcategories = useMemo(
    () =>
      tree.flatMap((c) =>
        (c.subcategories ?? []).map((s) => ({
          ...s,
          parent_name: c.name,
        })),
      ),
    [tree],
  );

  const q = search.trim().toLowerCase();
  const filteredCats = tree.filter((c) => !q || c.name.toLowerCase().includes(q));
  const filteredSubs = allSubcategories.filter(
    (s) =>
      (!selectedCategory || s.parent_name === selectedCategory) &&
      (!q || s.name.toLowerCase().includes(q) || s.parent_name.toLowerCase().includes(q)),
  );
  const filteredParts = parts.filter(
    (p) =>
      (!selectedCategory || p.category_name === selectedCategory) &&
      (!q ||
        p.name.toLowerCase().includes(q) ||
        (p.part_number ?? '').toLowerCase().includes(q) ||
        (p.brand ?? '').toLowerCase().includes(q) ||
        p.category_name.toLowerCase().includes(q) ||
        (p.subcategory_name ?? '').toLowerCase().includes(q)),
  );

  const setTab = (tab: 'categories' | 'subcategories' | 'parts') => {
    setSearchParams({ tab });
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <Package className="h-5 w-5 text-[#147D72]" />
              Parts Catalogue
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Read-only view of active Categories, Subcategories, and available spare parts.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/technician/parts-requests')}>
            Request Parts
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-[#E2EAE6] bg-white p-1 gap-1">
            <button
              type="button"
              onClick={() => setTab('categories')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                activeTab === 'categories' ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Categories ({tree.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('subcategories')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                activeTab === 'subcategories' ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]'
              }`}
            >
              <FolderTree className="h-3.5 w-3.5" />
              Subcategories ({allSubcategories.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('parts')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                activeTab === 'parts' ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Active Parts ({parts.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeTab !== 'categories' && (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-lg border border-[#CBD8D2] bg-white px-3 py-1.5 text-xs text-[#243447]"
              >
                <option value="">All Categories</option>
                {tree.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            )}
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#8292A1] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="rounded-lg border border-[#CBD8D2] bg-white pl-8 pr-3 py-1.5 text-xs w-52 focus:outline-none focus:border-[#147D72]"
              />
            </div>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-[#E2EAE6]/60 animate-pulse" />
            ))}
          </div>
        ) : activeTab === 'categories' ? (
          filteredCats.length === 0 ? (
            <EmptyState icon={<Layers className="h-5 w-5" />} title="No categories found" description="Try adjusting your search." />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCats.map((c) => (
                <Card key={c.id} className="hover:border-[#147D72]/50 transition-colors cursor-pointer" onClick={() => { setSelectedCategory(c.name); setTab('subcategories'); }}>
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#102A35]">{c.name}</p>
                      <p className="text-xs text-[#5A6B7C] mt-0.5">{c.subcategories.length} subcategories</p>
                    </div>
                    <Badge variant="emerald">Active</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : activeTab === 'subcategories' ? (
          filteredSubs.length === 0 ? (
            <EmptyState icon={<FolderTree className="h-5 w-5" />} title="No subcategories found" description="Select another category or clear search." />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSubs.map((s) => (
                <Card key={s.id} className="hover:border-[#147D72]/50 transition-colors cursor-pointer" onClick={() => { setSelectedCategory(s.parent_name); setTab('parts'); }}>
                  <CardContent className="p-4">
                    <p className="text-[11px] font-mono text-[#147D72]">{s.parent_name}</p>
                    <p className="text-sm font-bold text-[#102A35] mt-0.5">{s.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : filteredParts.length === 0 ? (
          <EmptyState icon={<Package className="h-5 w-5" />} title="No active parts available" description="Submit a manual parts request if you need a part not listed here." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredParts.map((p) => (
              <Card key={p.id}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#102A35] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#5A6B7C]">{p.category_name}{p.subcategory_name ? ` → ${p.subcategory_name}` : ''}</p>
                    </div>
                    <Badge variant={p.stock_status === 'OUT_OF_STOCK' ? 'danger' : 'emerald'}>
                      {p.available_quantity} {p.unit}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E2EAE6]">
                    <span className="font-mono text-[#5A6B7C]">{p.part_number || 'No SKU'}</span>
                    <span className="font-bold text-[#102A35]">{formatCurrency(p.selling_price)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
