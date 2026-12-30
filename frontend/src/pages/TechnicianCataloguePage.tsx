import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Boxes, Layers, RefreshCw, Search } from 'lucide-react';
import { api } from '../lib/api';
import { cn, extractApiError } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, Card, CardContent, EmptyState } from '../components/ui';

interface CategoryNode {
  id: number;
  name: string;
}

interface CataloguePart {
  id: number;
  name: string;
  category_name: string;
  brand: string | null;
  part_number: string | null;
  compatible_equipment: string | null;
  condition_type: string;
  unit: string;
  stock_status: string;
}

/**
 * Strictly READ-ONLY Parts Catalogue for Technicians (Categories -> Available Parts).
 * No Subcategory, no pricing, no internal supplier/cost fields.
 */
export function TechnicianCataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: 'categories' | 'parts' = tabParam === 'categories' ? 'categories' : 'parts';

  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [parts, setParts] = useState<CataloguePart[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, pRes] = await Promise.all([
        api.get<ApiResponse<CategoryNode[]>>('/categories/tree'),
        api.get<ApiResponse<CataloguePart[]>>('/technician/catalogue/active'),
      ]);
      setCategories(cRes.data.data ?? []);
      setParts(pRes.data.data ?? []);
    } catch (err) {
      setError(extractApiError(err, 'Could not load parts catalogue.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const q = search.trim().toLowerCase();

  const filteredCategories = useMemo(
    () => categories.filter((c) => !q || c.name.toLowerCase().includes(q)),
    [categories, q],
  );

  const filteredParts = useMemo(
    () =>
      parts.filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.brand ?? '').toLowerCase().includes(q) ||
          (p.part_number ?? '').toLowerCase().includes(q) ||
          p.category_name.toLowerCase().includes(q),
      ),
    [parts, q],
  );

  const setTab = (tab: 'categories' | 'parts') => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <Boxes className="h-5 w-5 text-[#147D72]" />
              Parts Catalogue
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Read-only view of active Categories and available spare parts.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-[#E2EAE6] bg-white p-1 gap-1">
            <button
              type="button"
              onClick={() => setTab('parts')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer',
                activeTab === 'parts' ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]',
              )}
            >
              <Boxes className="h-3.5 w-3.5" />
              Parts ({parts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('categories')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer',
                activeTab === 'categories' ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]',
              )}
            >
              <Layers className="h-3.5 w-3.5" />
              Categories ({categories.length})
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-3.5 w-3.5 text-[#8292A1] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search part name, brand, category..."
              className="w-full h-9 rounded-lg border border-[#CBD8D2] bg-white pl-8.5 pr-3 text-xs focus:outline-none focus:border-[#147D72]"
            />
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-[#E2EAE6]/60 animate-pulse" />
            ))}
          </div>
        ) : activeTab === 'categories' ? (
          filteredCategories.length === 0 ? (
            <EmptyState icon={<Layers className="h-5 w-5" />} title="No categories found" description="Try clearing your search filter." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredCategories.map((c) => (
                <Card key={c.id} className="hover:border-[#147D72]/50 transition-colors">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#E8F4F2] text-[#147D72] flex items-center justify-center shrink-0">
                      <Layers className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-bold text-[#102A35] truncate">{c.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : filteredParts.length === 0 ? (
          <EmptyState icon={<Boxes className="h-5 w-5" />} title="No parts found" description="Try clearing your search filter." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredParts.map((p) => (
              <Card key={p.id} className="hover:border-[#147D72]/50 transition-colors">
                <CardContent className="p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#102A35]">{p.name}</p>
                    <Badge variant={p.stock_status === 'OUT_OF_STOCK' ? 'danger' : 'emerald'}>
                      {p.stock_status === 'OUT_OF_STOCK' ? 'Unavailable' : 'Available'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-[#147D72] font-medium">{p.category_name}</p>
                  {p.brand && <p className="text-xs text-[#243447]">{p.brand}</p>}
                  {p.part_number && <p className="text-[11px] font-mono text-[#5A6B7C]">SKU: {p.part_number}</p>}
                  {p.compatible_equipment && (
                    <p className="text-[11px] text-[#5A6B7C] line-clamp-2">{p.compatible_equipment}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
