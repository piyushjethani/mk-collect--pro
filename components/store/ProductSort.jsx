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
    <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 border-y border-[#ddd5c9] mb-8">
      {/* Filter Trigger & Count */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenMobileFilter}
          className={`inline-flex items-center gap-2 px-5 py-2 border cap text-xs transition-colors cursor-pointer ${
            activeFilterCount > 0
              ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)]'
              : 'border-[var(--btn)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--btn)] hover:text-[var(--btnink)]'
          }`}
          aria-label="Open filter pop-up"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="ml-0.5 text-[var(--gold)]">({activeFilterCount})</span>
          )}
        </button>

        <span className="text-xs text-[var(--text-muted)] font-normal">
          Showing <span className="text-[var(--text-primary)] font-medium">{totalProducts}</span> Pieces
        </span>
      </div>

      {/* Right: Sort & View Mode */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="sort-select" className="cap text-xs text-[var(--text-muted)] hidden sm:inline">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={currentSort}
            onChange={handleSortChange}
            className="py-2 px-3 border border-[var(--line)] bg-[var(--surface)] text-xs font-normal text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        <div className="hidden sm:flex items-center border border-[var(--line)] bg-[var(--surface)]">
          <button
            onClick={() => onToggleViewMode && onToggleViewMode('grid')}
            className={`p-2 transition-colors ${
              viewMode === 'grid'
                ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid className="w-4 h-4 stroke-[1.5]" />
          </button>
          <button
            onClick={() => onToggleViewMode && onToggleViewMode('list')}
            className={`p-2 transition-colors ${
              viewMode === 'list'
                ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            aria-label="List view"
          >
            <List className="w-4 h-4 stroke-[1.4]" />
          </button>
        </div>
      </div>
    </div>
  );
}
