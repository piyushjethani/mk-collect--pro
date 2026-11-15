'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { SlidersHorizontal, LayoutGrid, List } from 'lucide-react';

export default function ProductSort({
  totalProducts = 0,
  onOpenMobileFilter,
  viewMode = 'grid',
  onToggleViewMode,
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
      {/* Product count & Mobile filter button */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileFilter}
          className="lg:hidden flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-burgundy text-burgundy text-xs font-semibold hover:bg-blush transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters</span>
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
