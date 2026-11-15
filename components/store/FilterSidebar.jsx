'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { formatINR } from '@/lib/utils';

export default function FilterSidebar({ facets, onApplyMobile }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const selectedCategory = searchParams.get('category') || '';
  const selectedColor = searchParams.get('color') || '';
  const selectedSize = searchParams.get('size') || '';
  const selectedOccasion = searchParams.get('occasion') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '1'); // Reset to page 1 on filter change
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
    if (onApplyMobile) onApplyMobile();
  };

  const clearAllFilters = () => {
    router.push(pathname, { scroll: false });
    if (onApplyMobile) onApplyMobile();
  };

  const hasActiveFilters = Boolean(
    selectedCategory || selectedColor || selectedSize || selectedOccasion || minPrice || maxPrice
  );

  return (
    <aside className="w-full space-y-6 text-ink">
      {/* Header with Clear All */}
      <div className="flex items-center justify-between pb-3 border-b border-rose-light">
        <h3 className="font-serif text-lg font-bold text-burgundy">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-xs text-deep-rose hover:text-burgundy flex items-center gap-1 font-semibold"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* 1. Category Filter */}
      {facets?.categories && facets.categories.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs uppercase font-bold tracking-wider text-deep-rose">Category</h4>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {facets.categories.map((cat) => (
              <label
                key={cat.id}
                onClick={() => updateParam('category', selectedCategory === cat.slug ? '' : cat.slug)}
                className="flex items-center justify-between text-xs cursor-pointer py-1 px-1.5 rounded hover:bg-blush/40 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                      selectedCategory === cat.slug
                        ? 'bg-burgundy border-burgundy text-white'
                        : 'border-rose-gold/50 bg-white'
                    }`}
                  >
                    {selectedCategory === cat.slug && <Check className="w-2.5 h-2.5" />}
                  </div>
                  <span className={selectedCategory === cat.slug ? 'font-semibold text-burgundy' : 'text-ink/80'}>
                    {cat.name}
                  </span>
                </div>
                <span className="text-[11px] text-deep-rose/60">({cat.count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* 2. Price Range Filter */}
      <div className="space-y-3 pt-3 border-t border-rose-light/50">
        <h4 className="text-xs uppercase font-bold tracking-wider text-deep-rose">Price Range</h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <label className="text-[10px] text-ink/60 block mb-1">Min (₹)</label>
            <input
              type="number"
              value={minPrice}
              placeholder="5,000"
              onChange={(e) => updateParam('minPrice', e.target.value)}
              className="w-full px-2.5 py-1.5 border border-rose-light rounded bg-white text-xs focus:border-burgundy focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] text-ink/60 block mb-1">Max (₹)</label>
            <input
              type="number"
              value={maxPrice}
              placeholder="2,00,000"
              onChange={(e) => updateParam('maxPrice', e.target.value)}
              className="w-full px-2.5 py-1.5 border border-rose-light rounded bg-white text-xs focus:border-burgundy focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 3. Color Swatches Filter */}
      {facets?.colors && facets.colors.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-rose-light/50">
          <div className="flex items-center justify-between">
            <h4 className="text-xs uppercase font-bold tracking-wider text-deep-rose">Color</h4>
            {selectedColor && (
              <span className="text-[11px] font-semibold text-burgundy">{selectedColor}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {facets.colors.map((c) => {
              const isSelected = selectedColor === c.name;
              return (
                <button
                  key={c.id}
                  onClick={() => updateParam('color', isSelected ? '' : c.name)}
                  title={`${c.name} (${c.count})`}
                  className={`relative w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 flex items-center justify-center ${
                    isSelected ? 'border-burgundy scale-110 shadow-sm' : 'border-rose-light/80'
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {isSelected && (
                    <Check
                      className={`w-3.5 h-3.5 ${
                        c.hex.toLowerCase() === '#ffffff' || c.hex.toLowerCase() === '#fffff0'
                          ? 'text-ink'
                          : 'text-white'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Size Filter Chips */}
      {facets?.sizes && facets.sizes.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-rose-light/50">
          <h4 className="text-xs uppercase font-bold tracking-wider text-deep-rose">Size</h4>
          <div className="flex flex-wrap gap-1.5">
            {facets.sizes.map((s) => {
              const isSelected = selectedSize === s.name;
              return (
                <button
                  key={s.id}
                  onClick={() => updateParam('size', isSelected ? '' : s.name)}
                  className={`px-3 py-1 text-xs rounded border transition-colors ${
                    isSelected
                      ? 'bg-burgundy text-white border-burgundy font-semibold'
                      : 'border-rose-light bg-white text-ink/80 hover:border-burgundy'
                  }`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Occasion Filter */}
      {facets?.occasions && facets.occasions.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-rose-light/50">
          <h4 className="text-xs uppercase font-bold tracking-wider text-deep-rose">Occasion</h4>
          <div className="space-y-1.5">
            {facets.occasions.map((occ) => (
              <label
                key={occ.id}
                onClick={() => updateParam('occasion', selectedOccasion === occ.slug ? '' : occ.slug)}
                className="flex items-center justify-between text-xs cursor-pointer py-1 px-1.5 rounded hover:bg-blush/40 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                      selectedOccasion === occ.slug
                        ? 'bg-burgundy border-burgundy text-white'
                        : 'border-rose-gold/50 bg-white'
                    }`}
                  >
                    {selectedOccasion === occ.slug && <Check className="w-2.5 h-2.5" />}
                  </div>
                  <span className={selectedOccasion === occ.slug ? 'font-semibold text-burgundy' : 'text-ink/80'}>
                    {occ.name}
                  </span>
                </div>
                <span className="text-[11px] text-deep-rose/60">({occ.count})</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
