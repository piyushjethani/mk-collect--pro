'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Check, X, RotateCcw } from 'lucide-react';
import { formatINR } from '@/lib/utils';

export default function FilterSidebar({ facets, onApplyMobile }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const categoryParam = searchParams.get('category') || '';
  const selectedCategories = categoryParam
    ? categoryParam.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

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
  };

  const toggleCategory = (slug) => {
    let next;
    if (selectedCategories.includes(slug)) {
      next = selectedCategories.filter((s) => s !== slug);
    } else {
      next = [...selectedCategories, slug];
    }
    updateParam('category', next.join(','));
  };

  const setPricePreset = (min, max) => {
    const params = new URLSearchParams(searchParams.toString());
    if (min) params.set('minPrice', min.toString());
    else params.delete('minPrice');

    if (max) params.set('maxPrice', max.toString());
    else params.delete('maxPrice');

    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const clearAllFilters = () => {
    router.push(pathname, { scroll: false });
  };

  const hasActiveFilters = Boolean(
    selectedCategories.length > 0 ||
      selectedColor ||
      selectedSize ||
      selectedOccasion ||
      minPrice ||
      maxPrice
  );

  return (
    <aside className="w-full space-y-6 text-ink">
      {/* Header with Clear All Button */}
      <div className="flex items-center justify-between pb-3 border-b border-rose-light/60">
        <div className="flex items-center gap-2">
          <h3 className="font-serif text-lg font-bold text-burgundy">Filters</h3>
          {hasActiveFilters && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-burgundy/10 text-burgundy">
              Active
            </span>
          )}
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 font-semibold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      {/* 1. Category Filter (Matching Collage / User Image) */}
      {facets?.categories && facets.categories.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs uppercase font-bold tracking-wider text-burgundy">
            Category
          </h4>
          <div className="space-y-1 max-h-56 overflow-y-auto pr-2 custom-scrollbar">
            {facets.categories.map((cat) => {
              const isChecked = selectedCategories.includes(cat.slug);
              return (
                <label
                  key={cat.id}
                  onClick={(e) => {
                    e.preventDefault();
                    toggleCategory(cat.slug);
                  }}
                  className={`flex items-center justify-between text-xs cursor-pointer py-1.5 px-2 rounded-xl transition-all select-none ${
                    isChecked
                      ? 'bg-[var(--surface-hover)] text-[var(--text-primary)] font-semibold'
                      : 'hover:bg-[var(--surface-hover)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                        isChecked
                          ? 'bg-[var(--btn)] border-[var(--btn)] text-[var(--btnink)] shadow-xs'
                          : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--text-primary)]'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="text-sm">{cat.name}</span>
                  </div>
                  <span className="text-xs text-[var(--text-muted)] font-mono">
                    ({cat.count})
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Price Range Filter */}
      <div className="space-y-3 pt-4 border-t border-rose-light/50">
        <h4 className="text-xs uppercase font-bold tracking-wider text-burgundy">
          Price Range
        </h4>
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div>
            <label className="text-xs text-[var(--text-muted)] block mb-1 font-medium">Min (₹)</label>
            <input
              type="number"
              value={minPrice}
              placeholder="5,000"
              onChange={(e) => updateParam('minPrice', e.target.value)}
              className="w-full px-3 py-2 border border-[var(--line)] rounded-xl bg-[var(--surface)] text-xs text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--text-muted)] block mb-1 font-medium">Max (₹)</label>
            <input
              type="number"
              value={maxPrice}
              placeholder="2,00,000"
              onChange={(e) => updateParam('maxPrice', e.target.value)}
              className="w-full px-3 py-2 border border-[var(--line)] rounded-xl bg-[var(--surface)] text-xs text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Quick Price Presets */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {[
            { label: 'Under ₹25k', min: '', max: 25000 },
            { label: '₹25k - ₹75k', min: 25000, max: 75000 },
            { label: '₹75k - ₹1.5L', min: 75000, max: 150000 },
            { label: '₹1.5L+', min: 150000, max: '' },
          ].map((preset) => {
            const isPresetActive =
              minPrice === (preset.min ? preset.min.toString() : '') &&
              maxPrice === (preset.max ? preset.max.toString() : '');
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setPricePreset(preset.min, preset.max)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                  isPresetActive
                    ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)] font-semibold'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Color Swatches Filter */}
      {facets?.colors && facets.colors.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-rose-light/50">
          <div className="flex items-center justify-between">
            <h4 className="text-xs uppercase font-bold tracking-wider text-burgundy">
              Color
            </h4>
            {selectedColor && (
              <span className="text-xs font-semibold text-burgundy">
                {selectedColor}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {facets.colors.map((c) => {
              const isSelected = selectedColor === c.name;
              return (
                <button
                  key={c.id}
                  type="button"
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
                        c.hex.toLowerCase() === '#ffffff' ||
                        c.hex.toLowerCase() === '#fffff0' ||
                        c.hex.toLowerCase() === '#f5f5dc'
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
        <div className="space-y-3 pt-4 border-t border-rose-light/50">
          <h4 className="text-xs uppercase font-bold tracking-wider text-burgundy">
            Size
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {facets.sizes.map((s) => {
              const isSelected = selectedSize === s.name;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => updateParam('size', isSelected ? '' : s.name)}
                  className={`px-3 py-1.5 text-xs rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)] font-semibold shadow-xs'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]'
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
        <div className="space-y-3 pt-4 border-t border-rose-light/50">
          <h4 className="text-xs uppercase font-bold tracking-wider text-burgundy">
            Occasion
          </h4>
          <div className="space-y-1 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
            {facets.occasions.map((occ) => {
              const isSelected = selectedOccasion === occ.slug;
              return (
                <label
                  key={occ.id}
                  onClick={(e) => {
                    e.preventDefault();
                    updateParam('occasion', isSelected ? '' : occ.slug);
                  }}
                  className={`flex items-center justify-between text-xs cursor-pointer py-1.5 px-2 rounded-xl transition-all select-none ${
                    isSelected
                      ? 'bg-[var(--surface-hover)] text-[var(--text-primary)] font-semibold'
                      : 'hover:bg-[var(--surface-hover)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-[var(--btn)] border-[var(--btn)] text-[var(--btnink)] shadow-xs'
                          : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--text-primary)]'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="text-sm">{occ.name}</span>
                  </div>
                  <span className="text-xs text-[var(--text-muted)] font-mono">
                    ({occ.count})
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
