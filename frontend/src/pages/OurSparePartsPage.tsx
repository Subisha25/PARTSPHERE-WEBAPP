import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ChevronRight, FolderTree, Layers, PackageCheck, Search, Wrench } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatStatusLabel } from '../lib/utils';
import type { ApiResponse } from '../types';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Alert, Badge, Button, Card, CardContent, EmptyState } from '../components/ui';

interface CategoryCard {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  subcategories_count: number;
  parts_count: number;
}

interface SubcategoryCard {
  id: number;
  category_id: number;
  category_name: string;
  name: string;
  description: string | null;
  image_url: string | null;
  parts_count: number;
}

interface PartCard {
  id: number;
  name: string;
  part_number: string | null;
  category_id: number;
  category_name: string;
  subcategory_id: number | null;
  subcategory_name: string | null;
  brand: string | null;
  compatible_equipment: string | null;
  model_type: string | null;
  description: string | null;
  condition_type: string;
  warranty_details: string | null;
  availability: string;
  stock_status: string;
  images: Array<{ id: string; original_name: string; external_url: string | null }>;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

function PartImageBanner({ part }: { part: PartCard }) {
  const first = part.images[0];
  const src = first?.external_url
    ? first.external_url
    : first?.id
      ? `${API_BASE}/public/our-spare-parts/parts/${part.id}/images/${first.id}`
      : null;

  if (!src) {
    return (
      <div className="h-44 w-full bg-[#F4F7F5] border-b border-[#E2EAE6] flex flex-col items-center justify-center text-[#8292A1] gap-1.5">
        <Wrench className="h-8 w-8 text-[#147D72]/50" />
        <span className="text-[11px]">No image uploaded</span>
      </div>
    );
  }
  return <img src={src} alt={part.name} loading="lazy" className="h-44 w-full object-cover border-b border-[#E2EAE6]" />;
}

export function OurSparePartsPage() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryCard | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<SubcategoryCard | null>(null);
  const [search, setSearch] = useState('');

  const [categories, setCategories] = useState<CategoryCard[]>([]);
  const [subcategories, setSubcategories] = useState<SubcategoryCard[]>([]);
  const [parts, setParts] = useState<PartCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<CategoryCard[]>>('/public/our-spare-parts/categories', {
        params: q.trim() ? { search: q.trim() } : undefined,
      });
      setCategories(res.data.data ?? []);
    } catch (err) {
      setError(extractApiError(err, 'Could not load categories.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSubcategories = useCallback(async (cat: CategoryCard, q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<SubcategoryCard[]>>(`/public/our-spare-parts/categories/${cat.id}/subcategories`, {
        params: q.trim() ? { search: q.trim() } : undefined,
      });
      setSubcategories(res.data.data ?? []);
    } catch (err) {
      setError(extractApiError(err, 'Could not load subcategories.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadParts = useCallback(async (cat: CategoryCard | null, sub: SubcategoryCard | null, q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<PartCard[]>>('/public/our-spare-parts/parts', {
        params: {
          category_id: cat?.id || undefined,
          subcategory_id: sub?.id || undefined,
          search: q.trim() || undefined,
        },
      });
      setParts(res.data.data ?? []);
    } catch (err) {
      setError(extractApiError(err, 'Could not load spare parts.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedSubcategory) {
      void loadParts(selectedCategory, selectedSubcategory, search);
    } else if (selectedCategory) {
      void loadSubcategories(selectedCategory, search);
    } else if (search.trim()) {
      void loadParts(null, null, search);
    } else {
      void loadCategories('');
    }
  }, [selectedCategory, selectedSubcategory, search, loadCategories, loadSubcategories, loadParts]);

  const handleBack = () => {
    setSearch('');
    if (selectedSubcategory) {
      setSelectedSubcategory(null);
    } else if (selectedCategory) {
      setSelectedCategory(null);
    }
  };

  const showingParts = Boolean(selectedSubcategory) || (!selectedCategory && search.trim().length > 0);

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex flex-col">
      {/* Standalone Public Website Header */}
      <header className="sticky top-0 z-30 bg-[#0B1E26]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="PARTSPHERE Home">
              <BrandLogo inverted />
            </Link>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#DCE6EA]/85 hover:text-[#35B7A1] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Website
            </Link>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="hidden sm:inline-flex text-xs font-medium text-[#DCE6EA]/90 hover:text-white px-3 py-1.5 rounded-full transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D9B77E] hover:bg-[#35B7A1] text-[#08161C] text-xs font-semibold px-4 py-2 transition-colors"
            >
              Get Started
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147D72] mb-1">
              Public Catalogue
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#102A35] flex items-center gap-2.5">
              <Wrench className="h-6 w-6 text-[#147D72]" />
              Our Spare Parts
            </h1>
            <p className="text-xs sm:text-sm text-[#5A6B7C] mt-1">
              Explore available categories, subcategories, and active spare parts. Pricing is provided via official quotation.
            </p>
          </div>
          {(selectedCategory || selectedSubcategory) && (
            <Button variant="outline" size="sm" onClick={handleBack} leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
              Back
            </Button>
          )}
        </div>

        {/* Breadcrumb + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white border border-[#E2EAE6] rounded-xl px-4 py-3 shadow-xs">
          <nav aria-label="Catalogue breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => { setSelectedCategory(null); setSelectedSubcategory(null); setSearch(''); }}
              className={`font-medium cursor-pointer hover:text-[#147D72] ${!selectedCategory ? 'text-[#102A35] font-semibold' : 'text-[#5A6B7C]'}`}
            >
              All Categories
            </button>
            {selectedCategory && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-[#8292A1]" />
                <button
                  type="button"
                  onClick={() => { setSelectedSubcategory(null); setSearch(''); }}
                  className={`font-medium cursor-pointer hover:text-[#147D72] ${!selectedSubcategory ? 'text-[#102A35] font-semibold' : 'text-[#5A6B7C]'}`}
                >
                  {selectedCategory.name}
                </button>
              </>
            )}
            {selectedSubcategory && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-[#8292A1]" />
                <span className="font-semibold text-[#102A35]">{selectedSubcategory.name}</span>
              </>
            )}
          </nav>

          <div className="relative w-full md:w-72">
            <Search className="h-3.5 w-3.5 text-[#8292A1] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                selectedSubcategory
                  ? 'Search parts...'
                  : selectedCategory
                    ? 'Search subcategories...'
                    : 'Search categories or parts...'
              }
              className="w-full h-9 rounded-lg border border-[#CBD8D2] bg-[#F4F7F5]/60 pl-8.5 pr-3 text-xs text-[#243447] placeholder:text-[#8292A1] focus:outline-none focus:bg-white focus:border-[#147D72]"
            />
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-52 rounded-xl bg-[#E2EAE6]/60 animate-pulse" />
            ))}
          </div>
        ) : showingParts ? (
          parts.length === 0 ? (
            <EmptyState
              icon={<PackageCheck className="h-6 w-6" />}
              title="No available spare parts found"
              description="Only active, in-stock spare parts are listed in our public catalogue."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {parts.map((part) => (
                <Card key={part.id} className="overflow-hidden h-full flex flex-col hover:border-[#147D72]/50 hover:shadow-md transition-all">
                  <PartImageBanner part={part} />
                  <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#102A35] leading-snug">{part.name}</h3>
                        <Badge variant={part.stock_status === 'OUT_OF_STOCK' ? 'danger' : 'emerald'}>
                          {part.availability}
                        </Badge>
                      </div>
                      {part.part_number && (
                        <p className="font-mono text-[11px] text-[#5A6B7C]">Part #: {part.part_number}</p>
                      )}
                      <p className="text-[11px] text-[#147D72] font-medium">
                        {part.category_name}{part.subcategory_name ? ` • ${part.subcategory_name}` : ''}
                      </p>
                      {part.brand && (
                        <p className="text-xs text-[#243447]"><strong>Brand:</strong> {part.brand}</p>
                      )}
                      {(part.compatible_equipment || part.model_type) && (
                        <p className="text-xs text-[#5A6B7C]">
                          <strong>Compatibility:</strong> {[part.compatible_equipment, part.model_type].filter(Boolean).join(' • ')}
                        </p>
                      )}
                      {part.description && (
                        <p className="text-xs text-[#5A6B7C] line-clamp-2">{part.description}</p>
                      )}
                    </div>
                    <div className="pt-2 border-t border-[#E2EAE6] flex flex-wrap gap-1.5 text-[10px]">
                      <Badge variant="neutral">{formatStatusLabel(part.condition_type)}</Badge>
                      {part.warranty_details && <Badge variant="mint">{part.warranty_details}</Badge>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : selectedCategory ? (
          subcategories.length === 0 ? (
            <EmptyState
              icon={<FolderTree className="h-6 w-6" />}
              title={`No active subcategories in ${selectedCategory.name}`}
              description="Subcategories will appear here once published."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {subcategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => { setSelectedSubcategory(sub); setSearch(''); }}
                  className="text-left group cursor-pointer focus:outline-none"
                >
                  <Card className="h-full transition-all group-hover:border-[#147D72]/60 group-hover:shadow-md group-hover:-translate-y-0.5">
                    <CardContent className="p-5 space-y-2.5">
                      <div className="h-10 w-10 rounded-xl bg-[#E8F4F2] text-[#147D72] flex items-center justify-center">
                        <FolderTree className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#102A35] group-hover:text-[#147D72] transition-colors">
                          {sub.name}
                        </h3>
                        {sub.description && (
                          <p className="text-xs text-[#5A6B7C] mt-1 line-clamp-2">{sub.description}</p>
                        )}
                      </div>
                      <Badge variant="neutral">{sub.parts_count} available part(s)</Badge>
                    </CardContent>
                  </Card>
                </button>
              ))}
            </div>
          )
        ) : categories.length === 0 ? (
          <EmptyState
            icon={<Layers className="h-6 w-6" />}
            title="No active categories yet"
            description="Spare parts categories will appear here once published."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => { setSelectedCategory(cat); setSelectedSubcategory(null); setSearch(''); }}
                className="text-left group cursor-pointer focus:outline-none"
              >
                <Card className="overflow-hidden h-full transition-all group-hover:border-[#147D72]/60 group-hover:shadow-md group-hover:-translate-y-0.5">
                  <div className="h-32 w-full bg-[#102A35] relative flex items-center justify-center">
                    <Layers className="h-10 w-10 text-[#35B7A1]/80" />
                    <div className="absolute bottom-2.5 right-2.5">
                      <Badge variant="mint">{cat.parts_count} parts</Badge>
                    </div>
                  </div>
                  <CardContent className="p-4 space-y-1.5">
                    <h3 className="text-sm font-bold text-[#102A35] group-hover:text-[#147D72] transition-colors">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="text-xs text-[#5A6B7C] line-clamp-2">{cat.description}</p>
                    )}
                    <p className="text-[11px] font-medium text-[#147D72]">
                      {cat.subcategories_count} active subcategor{cat.subcategories_count === 1 ? 'y' : 'ies'} →
                    </p>
                  </CardContent>
                </Card>
              </button>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-[#E2EAE6] bg-white py-5 text-center text-xs text-[#5A6B7C]">
        PARTSPHERE — Verified Parts. Trusted Supply. Need pricing?{' '}
        <Link to="/register" className="font-semibold text-[#147D72] hover:underline">
          Register as a Technician
        </Link>{' '}
        to request a quotation.
      </footer>
    </div>
  );
}
