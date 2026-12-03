'use client';

import Image from 'next/image';
import { Check, Layers } from 'lucide-react';

export function GalleryColorVariantCards({
  availableColors = [],
  selectedColor,
  onSelectColor,
  isColorOutOfStock,
  isColorLowStock,
  images = [],
}) {
  if (!availableColors || availableColors.length <= 1) return null;

  return (
    <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-[0.08em] font-semibold text-[var(--text-label)] flex items-center gap-2">
          <Layers className="w-4 h-4 text-[var(--gold-text)]" />
          <span>Available Colors:</span>
          <span className="font-serif text-base font-semibold normal-case tracking-normal text-[var(--text-heading)]">
            {selectedColor?.name}
          </span>
        </span>
        <span className="text-xs text-[var(--text-muted)] font-medium">
          {availableColors.length} variations
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {availableColors.map((col) => {
          const isSelected = selectedColor?.id === col.id;
          const isOOS = isColorOutOfStock(col.id);
          const isLow = !isOOS && isColorLowStock?.(col.id);
          const colorSampleImg = images?.find((img) => img.colorId === col.id)?.url;

          return (
            <button
              key={col.id}
              type="button"
              onClick={() => onSelectColor(col)}
              aria-pressed={isSelected}
              className={`p-2.5 rounded-xl text-left flex items-center gap-2.5 transition-all duration-200 ${
                isSelected
                  ? 'border-[1.5px] border-[var(--gold)] bg-[var(--surface-raised)] shadow-sm'
                  : 'border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] hover:border-[var(--text-secondary)]'
              }`}
            >
              {colorSampleImg ? (
                <div className="relative w-9 h-11 rounded-lg overflow-hidden shrink-0 border border-[var(--border)]">
                  <Image
                    src={colorSampleImg}
                    alt={col.name}
                    fill
                    className="object-cover object-top"
                    sizes="36px"
                  />
                </div>
              ) : (
                <span
                  className="w-6 h-6 rounded-full shrink-0 border border-white/20"
                  style={{ backgroundColor: col.hex }}
                />
              )}

              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-[var(--text-heading-sub)] truncate leading-tight">
                  {col.name}
                </p>
                <span
                  className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-xs font-medium leading-none ${
                    isOOS
                      ? 'bg-[var(--danger-bg)] text-[var(--danger-text)]'
                      : isLow
                      ? 'bg-[var(--warning-bg)] text-[var(--warning-text)]'
                      : 'bg-[var(--success-bg)] text-[var(--success-text)]'
                  }`}
                >
                  {isOOS ? 'Out of stock' : isLow ? 'Low stock' : 'In Stock'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ProductVariantControls({
  availableColors = [],
  availableSizes = [],
  variants = [],
  selectedColor,
  selectedSize,
  onSelectColor,
  onSelectSize,
  onOpenSizeGuide,
  isColorOutOfStock,
  quantity,
  stock,
  onChangeQuantity,
}) {
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 3;

  return (
    <div className="space-y-6">
      {/* Color Swatch Selector */}
      {availableColors.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.08em] font-semibold text-[var(--text-label)] flex items-center gap-2">
              <span>Colour:</span>
              <span className="font-serif text-base font-semibold normal-case tracking-normal text-[var(--text-heading)]">
                {selectedColor?.name}
              </span>
              {isColorOutOfStock(selectedColor?.id) && (
                <span className="text-xs font-medium normal-case tracking-normal bg-[var(--danger-bg)] text-[var(--danger-text)] px-2.5 py-0.5 rounded-full">
                  Out of stock
                </span>
              )}
            </span>
            <span className="text-xs text-[var(--text-muted)] font-medium">
              {availableColors.length} {availableColors.length === 1 ? 'color' : 'colors'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {availableColors.map((col) => {
              const isSelected = selectedColor?.id === col.id;
              const isOOS = isColorOutOfStock(col.id);

              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onSelectColor(col)}
                  aria-pressed={isSelected}
                  className={`group relative flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all duration-200 ${
                    isSelected
                      ? 'border-[1.5px] border-[var(--gold)] bg-[var(--surface-raised)] shadow-sm'
                      : 'border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] hover:border-[var(--text-secondary)]'
                  }`}
                  title={`${col.name}${isOOS ? ' (Out of stock)' : ''}`}
                >
                  <span
                    className="relative w-5 h-5 rounded-full border border-white/25 shrink-0 flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: col.hex }}
                  >
                    {isSelected && !isOOS && (
                      <Check
                        className={`w-3 h-3 ${
                          col.hex?.toLowerCase() === '#ffffff' ||
                          col.hex?.toLowerCase() === '#fffff0'
                            ? 'text-[#111111]'
                            : 'text-white'
                        }`}
                      />
                    )}
                    {isOOS && (
                      <span className="absolute w-[140%] h-[1.5px] bg-[#F87171] rotate-45 pointer-events-none" />
                    )}
                  </span>

                  <span
                    className={`text-[13px] font-semibold ${
                      isSelected ? 'text-[var(--text-heading)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {col.name}
                  </span>

                  {isOOS && (
                    <span className="text-xs font-medium bg-[var(--danger-bg)] text-[var(--danger-text)] px-2 py-0.5 rounded-full">
                      Out
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Size Selector */}
      {availableSizes.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.08em] font-semibold text-[var(--text-label)]">
              Size:{' '}
              <span className="font-serif text-base font-semibold normal-case tracking-normal text-[var(--text-heading)] ml-1">
                {selectedSize?.name}
              </span>
            </span>
            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-soft)] hover:underline"
            >
              Size Guide
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((s) => {
              const isSelected = selectedSize?.id === s.id;
              const variantForSize = variants?.find(
                (v) => v.sizeId === s.id && (!selectedColor || v.colorId === selectedColor.id)
              );
              const sizeStock = variantForSize ? variantForSize.stock : 0;
              const disabled = sizeStock <= 0;

              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelectSize(s)}
                  className={`min-w-[52px] py-2 px-3.5 text-sm rounded-lg font-semibold transition-all duration-150 ${
                    disabled
                      ? 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-disabled)] cursor-not-allowed line-through'
                      : isSelected
                      ? 'bg-[var(--btn)] text-[var(--btnink)] border-[1.5px] border-[var(--btn)] shadow-sm'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-heading)] hover:border-[var(--text-secondary)]'
                  }`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity Stepper & Stock Pill */}
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <div className="flex items-center border border-[var(--border)] rounded-lg overflow-hidden bg-[var(--surface)]">
          <button
            type="button"
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="w-10 h-10 text-base text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-heading)] font-semibold transition-colors disabled:text-[var(--text-disabled)] disabled:cursor-not-allowed"
          >
            -
          </button>
          <span className="px-4 text-sm font-semibold text-[var(--text-heading)] min-w-[40px] text-center">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => onChangeQuantity(Math.min(stock, quantity + 1))}
            disabled={quantity >= stock}
            aria-label="Increase quantity"
            className="w-10 h-10 text-base text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-heading)] font-semibold transition-colors disabled:text-[var(--text-disabled)] disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>

        {isOutOfStock ? (
          <span className="text-xs font-semibold bg-[var(--danger-bg)] text-[var(--danger-text)] px-3.5 py-1.5 rounded-full">
            Out of stock
          </span>
        ) : isLowStock ? (
          <span className="text-xs font-semibold bg-[var(--warning-bg)] text-[var(--warning-text)] px-3.5 py-1.5 rounded-full">
            Low stock · Only {stock} left
          </span>
        ) : (
          <span className="text-xs font-semibold bg-[var(--success-bg)] text-[var(--success-text)] px-3.5 py-1.5 rounded-full">
            ✓ In Stock
          </span>
        )}
      </div>
    </div>
  );
}
