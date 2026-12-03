'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { ChevronRight, Frown, X, RotateCcw } from 'lucide-react';
import ProductCard from './ProductCard';
import FilterDrawer from './FilterDrawer';
import ProductSort from './ProductSort';
import { formatINR } from '@/lib/utils';

export default function ProductListingView({
  title = 'Collections',
  breadcrumbs = [],
  products = [],
  facets = {},
  meta = { total: 0, page: 1, limit: 12, totalPages: 1 },
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Extract Active Filter Attributes
  const categoryParam = searchParams.get('category') || '';
  const selectedCategories = categoryParam
    ? categoryParam.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const selectedColor = searchParams.get('color') || '';
  const selectedSize = searchParams.get('size') || '';
  const selectedOccasion = searchParams.get('occasion') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const activeFilterCount =
    selectedCategories.length +
    (selectedColor ? 1 : 0) +
    (selectedSize ? 1 : 0) +
    (selectedOccasion ? 1 : 0) +
    (minPrice || maxPrice ? 1 : 0);

  const removeSingleFilter = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (key === 'category') {
      const next = selectedCategories.filter((c) => c !== value);
      if (next.length > 0) params.set('category', next.join(','));
      else params.delete('category');
    } else if (key === 'price') {
      params.delete('minPrice');
      params.delete('maxPrice');
    } else {
      params.delete(key);
    }
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const clearAllFilters = () => {
    router.push(pathname, { scroll: false });
  };

  return (
    <div className="bg-offwhite min-h-screen py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-4 sm:mb-6 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-[var(--text-primary)] transition-colors">
            Home
          </Link>
          {breadcrumbs.map((b, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              {b.href ? (
                <Link href={b.href} className="hover:text-[var(--text-primary)] transition-colors">
                  {b.label}
                </Link>
              ) : (
                <span className="font-semibold text-[var(--text-primary)]">{b.label}</span>
              )}
            </span>
          ))}
        </nav>

        {/* Page Title & Subtitle */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h1 className="font-serif text-[clamp(36px,4vw,44px)] font-semibold text-[var(--text-heading)] tracking-[0.02em] leading-tight">
            {title}
          </h1>
          <p className="font-serif italic text-[15px] text-[var(--text-muted)] mt-2">
            Luxury handwoven ethnic heirlooms &amp; contemporary silhouettes
          </p>
        </div>

        {/* Sort, View Toggle & Filter Button Bar */}
        <ProductSort
          totalProducts={meta.total}
          onOpenMobileFilter={() => setFilterModalOpen(true)}
          viewMode={viewMode}
          onToggleViewMode={setViewMode}
          activeFilterCount={activeFilterCount}
        />

        {/* Active Filter Pills (if any filters are applied) */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-white/70 rounded-2xl border border-rose-light/60">
            <span className="text-xs font-semibold text-[var(--text-secondary)] mr-1">
              Active Filters:
            </span>

            {/* Category Pills */}
            {selectedCategories.map((slug) => {
              const matchedCat = facets?.categories?.find((c) => c.slug === slug);
              const label = matchedCat?.name || slug;
              return (
                <button
                  key={slug}
                  onClick={() => removeSingleFilter('category', slug)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 text-burgundy hover:bg-burgundy hover:text-white text-xs font-medium transition-colors"
                >
                  <span>{label}</span>
                  <X className="w-3 h-3" />
                </button>
              );
            })}

            {/* Price Range Pill */}
            {(minPrice || maxPrice) && (
              <button
                onClick={() => removeSingleFilter('price')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 text-burgundy hover:bg-burgundy hover:text-white text-xs font-medium transition-colors"
              >
                <span>
                  Price: {minPrice ? formatINR(parseFloat(minPrice)) : '₹0'} -{' '}
                  {maxPrice ? formatINR(parseFloat(maxPrice)) : 'Max'}
                </span>
                <X className="w-3 h-3" />
              </button>
            )}

            {/* Color Pill */}
            {selectedColor && (
              <button
                onClick={() => removeSingleFilter('color')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 text-burgundy hover:bg-burgundy hover:text-white text-xs font-medium transition-colors"
              >
                <span>Color: {selectedColor}</span>
                <X className="w-3 h-3" />
              </button>
            )}

            {/* Size Pill */}
            {selectedSize && (
              <button
                onClick={() => removeSingleFilter('size')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 text-burgundy hover:bg-burgundy hover:text-white text-xs font-medium transition-colors"
              >
                <span>Size: {selectedSize}</span>
                <X className="w-3 h-3" />
              </button>
            )}

            {/* Occasion Pill */}
            {selectedOccasion && (
              <button
                onClick={() => removeSingleFilter('occasion')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 text-burgundy hover:bg-burgundy hover:text-white text-xs font-medium transition-colors"
              >
                <span>Occasion: {selectedOccasion}</span>
                <X className="w-3 h-3" />
              </button>
            )}

            {/* Clear All Link */}
            <button
              onClick={clearAllFilters}
              className="ml-auto text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 transition-colors pl-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          </div>
        )}

        {/* Full-Width Product Grid */}
        <div className="w-full">
          {products.length > 0 ? (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6'
                  : 'flex flex-col gap-4'
              }
            >
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="py-20 text-center bg-[#f1ece4]/40 border border-[#ddd5c9] p-8">
              <Frown className="w-10 h-10 text-[#b08d4f] stroke-[1.3] mx-auto mb-3" />
              <h3 className="font-serif text-2xl font-normal text-[var(--text-primary)] mb-2">
                No matching designs found
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md mx-auto mb-6 leading-relaxed font-light">
                We could not find any products matching your selected filter criteria. Try
                clearing filters or searching for another keyword.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="atelier-btn"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pop-up Filter Modal */}
      <FilterDrawer
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        facets={facets}
        totalProducts={meta.total}
      />
    </div>
  );
}
