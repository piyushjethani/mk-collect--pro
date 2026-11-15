'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { SlidersHorizontal, LayoutGrid, List } from 'lucide-react';

export default function ProductSort({
  totalProducts = 0,
  onOpenMobileFilter,
  viewMode = 'grid',
  onToggleViewMode,
  activeFilterCount = 0,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const currentSort = searchParams.get('sort') || 'newest';

  const handleSortChange = (e) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', e.target.value);
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-b border-rose-light/70 mb-6">
      {/* Filter Button & Product Count */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileFilter}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold shadow-xs transition-all duration-200 cursor-pointer ${
            activeFilterCount > 0
              ? 'bg-burgundy text-white border-burgundy hover:bg-deep-rose'
              : 'border-burgundy/80 bg-white text-burgundy hover:bg-blush/60'
          }`}
          aria-label="Open filter pop-up"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span
              className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                activeFilterCount > 0
                  ? 'bg-white text-burgundy'
                  : 'bg-burgundy text-white'
              }`}
            >
              {activeFilterCount}
            </span>
          )}
        </button>

        <span className="text-xs sm:text-sm text-ink/70 font-medium">
          Showing <span className="font-bold text-ink">{totalProducts}</span> Products
        </span>
      </div>

      {/* Right: Sort Dropdown & Grid/List View Toggle */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="sort-select" className="text-ink/60 font-medium hidden sm:inline">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={currentSort}
            onChange={handleSortChange}
            className="py-1.5 px-3 rounded-lg border border-rose-light bg-white text-xs font-medium text-ink focus:border-burgundy focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {/* Grid/List View Toggle Buttons */}
        <div className="hidden sm:flex items-center border border-rose-light rounded-lg overflow-hidden bg-white">
          <button
            onClick={() => onToggleViewMode && onToggleViewMode('grid')}
            className={`p-1.5 transition-colors ${
              viewMode === 'grid' ? 'bg-blush text-burgundy' : 'text-ink/50 hover:text-ink'
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggleViewMode && onToggleViewMode('list')}
            className={`p-1.5 transition-colors ${
              viewMode === 'list' ? 'bg-blush text-burgundy' : 'text-ink/50 hover:text-ink'
            }`}
            aria-label="List view"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
