import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Car,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Factory,
  Layers,
  PackageCheck,
  Refrigerator,
  Search,
  WashingMachine,
  Wind,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { api } from '../lib/api';
import { cn, extractApiError, formatStatusLabel } from '../lib/utils';
import type { ApiResponse } from '../types';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Alert, Badge, Button, Card, CardContent, EmptyState, Modal } from '../components/ui';

interface CategoryCard {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  parts_count: number;
}

interface PartImage {
  id: string;
  original_name: string;
  external_url: string | null;
}

interface PartCard {
  id: number;
  name: string;
  part_number: string | null;
  category_id: number | null;
  category_name: string | null;
  brand: string | null;
  compatible_equipment: string | null;
  model_type: string | null;
  description: string | null;
  condition_type: string | null;
  unit: string | null;
  warranty_details: string | null;
  availability: string;
  stock_status: string;
  images: PartImage[];
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

function getCategoryIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes('ac') || n.includes('air') || n.includes('hvac') || n.includes('cool')) return Wind;
  if (n.includes('wash')) return WashingMachine;
  if (n.includes('fridge') || n.includes('refrig')) return Refrigerator;
  if (n.includes('car') || n.includes('vehicle') || n.includes('auto') || n.includes('bike')) return Car;
  if (n.includes('electro') || n.includes('pcb') || n.includes('chip')) return Cpu;
  if (n.includes('electr') || n.includes('wire') || n.includes('power')) return Zap;
  if (n.includes('indus') || n.includes('machin')) return Factory;
  return Wrench;
}

function getImageSrc(partId: number, img?: PartImage | null): string | null {
  if (!img) return null;
  if (img.external_url) return img.external_url;
  if (img.id) return `${API_BASE}/public/our-spare-parts/parts/${partId}/images/${img.id}`;
  return null;
}

function PartImageBanner({ part, className }: { part: PartCard; className?: string }) {
  const [failed, setFailed] = useState(false);
  const src = getImageSrc(part.id, part.images[0]);

  if (!src || failed) {
    const Icon = getCategoryIcon(part.category_name ?? '');
    return (
      <div className={cn('h-40 sm:h-44 w-full bg-[#F4F7F5] border-b border-[#E2EAE6] flex flex-col items-center justify-center text-[#8292A1] gap-1.5', className)}>
        <Icon className="h-9 w-9 text-[#147D72]/50" />
        <span className="text-[11px]">No image available</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={part.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('h-40 sm:h-44 w-full object-cover border-b border-[#E2EAE6] bg-white', className)}
    />
  );
}

function PartGalleryModal({ part, onClose }: { part: PartCard | null; onClose: () => void }) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [part?.id]);

  if (!part) return null;
  const imgs = part.images ?? [];
  const activeImg = imgs[activeIdx] ?? null;
  const activeSrc = getImageSrc(part.id, activeImg);

  const specs: Array<{ label: string; value: string | null | undefined }> = [
    { label: 'Category', value: part.category_name },
    { label: 'Brand', value: part.brand },
    { label: 'Part Number / SKU', value: part.part_number },
    { label: 'Compatible Equipment', value: part.compatible_equipment },
    { label: 'Model / Type', value: part.model_type },
    { label: 'Condition', value: part.condition_type ? formatStatusLabel(part.condition_type) : null },
    { label: 'Unit', value: part.unit },
    { label: 'Warranty', value: part.warranty_details },
  ].filter((s) => Boolean(s.value && String(s.value).trim() !== ''));

  return (
    <Modal
      open={Boolean(part)}
      onClose={onClose}
      title={part.name}
      description={part.category_name ? `Category: ${part.category_name}` : undefined}
      size="lg"
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <Link to="/register" className="text-xs font-semibold text-[#147D72] hover:underline">
            Need pricing? Register as a Technician →
          </Link>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Image Gallery */}
        <div className="space-y-2.5">
          <div className="relative rounded-xl border border-[#E2EAE6] bg-[#F4F7F5] overflow-hidden flex items-center justify-center h-60 sm:h-72">
            {activeSrc ? (
              <img src={activeSrc} alt={part.name} className="max-h-full max-w-full object-contain" />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-[#8292A1]">
                <Wrench className="h-10 w-10 text-[#147D72]/50" />
                <span className="text-xs">No image available</span>
              </div>
            )}
            {imgs.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => setActiveIdx((prev) => (prev - 1 + imgs.length) % imgs.length)}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-white/90 border border-[#CBD8D2] text-[#102A35] flex items-center justify-center shadow cursor-pointer hover:bg-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => setActiveIdx((prev) => (prev + 1) % imgs.length)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-white/90 border border-[#CBD8D2] text-[#102A35] flex items-center justify-center shadow cursor-pointer hover:bg-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
          {imgs.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {imgs.map((img, i) => {
                const thumbSrc = getImageSrc(part.id, img);
                return (
                  <button
                    key={img.id || i}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={cn(
                      'h-14 w-14 rounded-lg border-2 overflow-hidden shrink-0 cursor-pointer bg-white',
                      i === activeIdx ? 'border-[#147D72]' : 'border-[#E2EAE6] opacity-75 hover:opacity-100',
                    )}
                  >
                    {thumbSrc && <img src={thumbSrc} alt={`${part.name} ${i + 1}`} className="h-full w-full object-cover" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Non-price Specification Grid */}
        {specs.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {specs.map((sp) => (
              <div key={sp.label} className="rounded-lg border border-[#E2EAE6] bg-[#F4F7F5]/60 px-3 py-2">
                <p className="text-[10.5px] font-medium text-[#5A6B7C]">{sp.label}</p>
                <p className="text-xs font-semibold text-[#102A35] mt-0.5 break-words">{sp.value}</p>
              </div>
            ))}
          </div>
        )}

        {part.description && (
          <div className="rounded-xl border border-[#E2EAE6] bg-white p-3.5 space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A6B7C]">Description</p>
            <p className="text-xs text-[#243447] leading-relaxed whitespace-pre-line">{part.description}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function OurSparePartsPage() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryCard | null>(null);
  const [activePart, setActivePart] = useState<PartCard | null>(null);
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('');

  const [categories, setCategories] = useState<CategoryCard[]>([]);
  const [parts, setParts] = useState<PartCard[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingParts, setLoadingParts] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    setLoadingCats(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<CategoryCard[]>>('/public/our-spare-parts/categories');
      setCategories(res.data.data ?? []);
    } catch (err) {
      setError(extractApiError(err, 'Could not load categories.'));
    } finally {
      setLoadingCats(false);
    }
  }, []);

  const loadParts = useCallback(async (cat: CategoryCard | null, q: string, brand: string) => {
    setLoadingParts(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<PartCard[]>>('/public/our-spare-parts/parts', {
        params: {
          category_id: cat?.id || undefined,
          search: q.trim() || undefined,
          brand: brand.trim() || undefined,
        },
      });
      setParts(res.data.data ?? []);
    } catch (err) {
      setError(extractApiError(err, 'Could not load spare parts.'));
    } finally {
      setLoadingParts(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (selectedCategory || search.trim() || brandFilter.trim()) {
      void loadParts(selectedCategory, search, brandFilter);
    } else {
      setParts([]);
    }
  }, [selectedCategory, search, brandFilter, loadParts]);

  const uniqueBrands = useMemo(() => {
    const set = new Set<string>();
    parts.forEach((p) => {
      if (p.brand?.trim()) set.add(p.brand.trim());
    });
    return Array.from(set).sort();
  }, [parts]);

  const showingParts = Boolean(selectedCategory) || search.trim().length > 0 || brandFilter.trim().length > 0;

  const clearFilters = () => {
    setSelectedCategory(null);
    setSearch('');
    setBrandFilter('');
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex flex-col">
      {/* Standalone Public Header */}
      <header className="sticky top-0 z-30 bg-[#0B1E26]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link to="/" aria-label="VRepair Home" className="shrink-0">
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
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              className="hidden sm:inline-flex text-xs font-medium text-[#DCE6EA]/90 hover:text-white px-3 py-1.5 rounded-full transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D9B77E] hover:bg-[#35B7A1] text-[#08161C] text-xs font-semibold px-3.5 sm:px-4 py-2 transition-colors"
            >
              Get Started
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fade-in">
        {/* Hero Title */}
        <div className="rounded-2xl bg-gradient-to-br from-[#102A35] to-[#147D72] text-white p-5 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#35B7A1]">
                Public Catalogue
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                OUR SPHERE PARTS
              </h1>
              <p className="text-xs sm:text-sm text-white/85">
                Explore our range of spare parts across multiple categories.
              </p>
            </div>

            {showingParts && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="bg-white/10 text-white border-white/25 hover:bg-white/20 self-start md:self-auto"
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              >
                All Categories
              </Button>
            )}
          </div>
        </div>

        {/* Search & Brand Filter Bar */}
        <div className="bg-white border border-[#E2EAE6] rounded-xl p-3 sm:p-4 shadow-xs flex flex-col md:flex-row md:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#8292A1] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by part name, brand, or part number..."
              className="w-full h-10 rounded-lg border border-[#CBD8D2] bg-[#F4F7F5]/60 pl-9 pr-8 text-xs sm:text-sm text-[#243447] placeholder:text-[#8292A1] focus:outline-none focus:bg-white focus:border-[#147D72]"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8292A1] hover:text-[#102A35] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <input
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            list="sphere-brand-options"
            placeholder="Filter by brand..."
            className="w-full md:w-52 h-10 rounded-lg border border-[#CBD8D2] bg-[#F4F7F5]/60 px-3 text-xs sm:text-sm text-[#243447] placeholder:text-[#8292A1] focus:outline-none focus:bg-white focus:border-[#147D72]"
          />
          <datalist id="sphere-brand-options">
            {uniqueBrands.map((b) => (
              <option key={b} value={b} />
            ))}
          </datalist>

          {showingParts && (
            <Button variant="ghost" size="sm" onClick={clearFilters} leftIcon={<X className="h-3.5 w-3.5" />}>
              Clear
            </Button>
          )}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* Category Cards Strip (always visible at top for quick switching) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#5A6B7C]">
              Categories
            </h2>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="text-xs font-semibold text-[#147D72] hover:underline cursor-pointer"
              >
                Show all categories
              </button>
            )}
          </div>

          {loadingCats ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 rounded-xl bg-[#E2EAE6]/60 animate-pulse" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <EmptyState
              icon={<Layers className="h-6 w-6" />}
              title="No active categories yet"
              description="Spare parts categories will appear here once published."
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {categories.map((cat) => {
                const Icon = getCategoryIcon(cat.name);
                const active = selectedCategory?.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(active ? null : cat)}
                    className="text-left group cursor-pointer focus:outline-none"
                  >
                    <Card
                      className={cn(
                        'h-full transition-all duration-150',
                        active
                          ? 'border-[#147D72] bg-[#E8F4F2]/70 ring-2 ring-[#147D72]/25 shadow-sm'
                          : 'hover:border-[#147D72]/50 hover:shadow-md hover:-translate-y-0.5',
                      )}
                    >
                      <CardContent className="p-3.5 sm:p-4 flex flex-col justify-between gap-3 h-full">
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={cn(
                              'h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                              active
                                ? 'bg-[#147D72] text-white'
                                : 'bg-[#102A35] text-[#35B7A1] group-hover:bg-[#147D72] group-hover:text-white',
                            )}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <Badge variant={active ? 'emerald' : 'neutral'}>
                            {cat.parts_count} {cat.parts_count === 1 ? 'part' : 'parts'}
                          </Badge>
                        </div>
                        <div>
                          <h3 className="text-xs sm:text-sm font-bold text-[#102A35] leading-snug">
                            {cat.name}
                          </h3>
                          {cat.description && (
                            <p className="text-[11px] text-[#5A6B7C] mt-0.5 line-clamp-2">{cat.description}</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Parts Section (displayed when a category is selected or a search/brand filter is active) */}
        {showingParts && (
          <section className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#102A35]">
                {selectedCategory ? selectedCategory.name : 'Matching Spare Parts'}
                {!loadingParts && (
                  <span className="ml-2 text-xs font-medium text-[#5A6B7C]">
                    ({parts.length} {parts.length === 1 ? 'item' : 'items'})
                  </span>
                )}
              </h2>
            </div>

            {loadingParts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-64 rounded-xl bg-[#E2EAE6]/60 animate-pulse" />
                ))}
              </div>
            ) : parts.length === 0 ? (
              <EmptyState
                icon={<PackageCheck className="h-6 w-6" />}
                title="No matching spare parts"
                description="Try clearing your search or selecting a different category."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
                {parts.map((part) => (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => setActivePart(part)}
                    className="text-left group cursor-pointer focus:outline-none"
                  >
                    <Card className="overflow-hidden h-full flex flex-col transition-all group-hover:border-[#147D72]/60 group-hover:shadow-md group-hover:-translate-y-0.5">
                      <PartImageBanner part={part} />
                      <CardContent className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#102A35] leading-snug group-hover:text-[#147D72] transition-colors">
                              {part.name}
                            </h3>
                            <Badge variant={part.stock_status === 'OUT_OF_STOCK' ? 'danger' : 'emerald'}>
                              {part.availability}
                            </Badge>
                          </div>

                          {part.category_name && (
                            <p className="text-[11px] font-medium text-[#147D72]">{part.category_name}</p>
                          )}
                          {part.brand && (
                            <p className="text-xs text-[#243447]"><strong>Brand:</strong> {part.brand}</p>
                          )}
                          {part.part_number && (
                            <p className="font-mono text-[11px] text-[#5A6B7C]">SKU: {part.part_number}</p>
                          )}
                          {(part.compatible_equipment || part.model_type) && (
                            <p className="text-xs text-[#5A6B7C] line-clamp-2">
                              <strong>Compatibility:</strong> {[part.compatible_equipment, part.model_type].filter(Boolean).join(' • ')}
                            </p>
                          )}
                          {part.description && (
                            <p className="text-xs text-[#5A6B7C] line-clamp-2">{part.description}</p>
                          )}
                        </div>

                        <div className="pt-2 border-t border-[#E2EAE6] flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
                          <div className="flex flex-wrap gap-1.5">
                            {part.condition_type && (
                              <Badge variant="neutral">{formatStatusLabel(part.condition_type)}</Badge>
                            )}
                            {part.warranty_details && <Badge variant="mint">{part.warranty_details}</Badge>}
                          </div>
                          <span className="text-[11px] font-semibold text-[#147D72]">View details →</span>
                        </div>
                      </CardContent>
                    </Card>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-[#E2EAE6] bg-white py-5 px-4 text-center text-xs text-[#5A6B7C]">
        VRepair — Verified Parts. Trusted Repairs. Need pricing?{' '}
        <Link to="/register" className="font-semibold text-[#147D72] hover:underline">
          Register as a Technician
        </Link>{' '}
        to request a quotation.
      </footer>

      <PartGalleryModal part={activePart} onClose={() => setActivePart(null)} />
    </div>
  );
}
