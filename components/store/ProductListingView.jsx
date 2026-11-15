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
        <nav className="flex items-center gap-1.5 text-xs text-deep-rose/70 mb-4 sm:mb-6 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-burgundy transition-colors">
            Home
          </Link>
          {breadcrumbs.map((b, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <ChevronRight className="w-3.5 h-3.5 text-rose-gold/70" />
              {b.href ? (
                <Link href={b.href} className="hover:text-burgundy transition-colors">
                  {b.label}
                </Link>
              ) : (
                <span className="font-semibold text-burgundy">{b.label}</span>
              )}
            </span>
          ))}
        </nav>

        {/* Page Title & Subtitle */}
        <div className="mb-6 sm:mb-8">
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-burgundy tracking-tight">
            {title}
          </h1>
          <p className="font-serif italic text-xs sm:text-sm text-deep-rose mt-1">
            Luxury handwoven ethnic heirlooms & contemporary silhouettes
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
            <span className="text-xs font-semibold text-deep-rose mr-1">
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
              className="ml-auto text-xs font-semibold text-deep-rose hover:text-burgundy flex items-center gap-1 transition-colors pl-2"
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
            <div className="py-20 text-center bg-white rounded-3xl border border-rose-light p-8 shadow-xs">
              <Frown className="w-12 h-12 text-rose-gold mx-auto mb-3" />
              <h3 className="font-serif text-xl font-bold text-burgundy mb-2">
                No matching designs found
              </h3>
              <p className="text-xs sm:text-sm text-ink/70 max-w-md mx-auto mb-6 leading-relaxed">
                We could not find any products matching your selected filter criteria. Try
                clearing filters or searching for another keyword.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-6 py-2.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold tracking-wider transition-colors shadow-sm"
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
