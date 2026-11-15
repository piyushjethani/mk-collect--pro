'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Frown } from 'lucide-react';
import ProductCard from './ProductCard';
import FilterSidebar from './FilterSidebar';
import FilterDrawer from './FilterDrawer';
import ProductSort from './ProductSort';

export default function ProductListingView({
  title = 'Collections',
  breadcrumbs = [],
  products = [],
  facets = {},
  meta = { total: 0, page: 1, limit: 12, totalPages: 1 },
}) {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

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

        {/* Page Title & Tag */}
        <div className="mb-6 sm:mb-8">
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-burgundy tracking-tight">
            {title}
          </h1>
          <p className="font-serif italic text-xs sm:text-sm text-deep-rose mt-1">
            Luxury handwoven ethnic heirlooms & contemporary silhouettes
          </p>
        </div>

        {/* Main 2-Column Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Left Sidebar (Sticky) */}
          <div className="hidden lg:block w-64 shrink-0 sticky top-28 bg-white p-5 rounded-2xl border border-rose-light/70 shadow-sm">
            <FilterSidebar facets={facets} />
          </div>

          {/* Right Product Grid Area */}
          <div className="flex-1 w-full">
            {/* Sort & View Controls */}
            <ProductSort
              totalProducts={meta.total}
              onOpenMobileFilter={() => setMobileFilterOpen(true)}
              viewMode={viewMode}
              onToggleViewMode={setViewMode}
            />

            {/* Products Listing */}
            {products.length > 0 ? (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6'
                    : 'flex flex-col gap-4'
                }
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="py-20 text-center bg-white rounded-2xl border border-rose-light p-8">
                <Frown className="w-12 h-12 text-rose-gold mx-auto mb-3" />
                <h3 className="font-serif text-xl font-bold text-burgundy mb-2">
                  No matching designs found
                </h3>
                <p className="text-xs sm:text-sm text-ink/70 max-w-md mx-auto mb-6 leading-relaxed">
                  We could not find any products matching your selected filter criteria. Try
                  clearing filters or searching for another keyword.
                </p>
                <Link
                  href="/collections"
                  className="px-6 py-2.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold tracking-wider transition-colors"
                >
                  Clear All Filters
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Filter */}
      <FilterDrawer
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        facets={facets}
      />
    </div>
  );
}
