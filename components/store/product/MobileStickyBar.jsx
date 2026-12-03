'use client';

import { formatINR } from '@/lib/utils';

export default function MobileStickyBar({
  price,
  isOutOfStock,
  onAddToCart,
  onBuyNow,
}) {
  return (
    <div className="lg:hidden fixed bottom-14 sm:bottom-0 left-0 right-0 z-30 bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--border)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_28px_rgba(0,0,0,0.35)]">
      <div className="max-w-xl mx-auto flex items-center gap-3">
        <div className="shrink-0 pr-1">
          <span className="block text-xs uppercase tracking-[0.08em] text-[var(--text-muted)] font-semibold">
            Price
          </span>
          <span className="font-serif text-lg font-semibold text-[var(--text-heading)] leading-none">
            {formatINR(price)}
          </span>
        </div>

        <button
          type="button"
          onClick={onAddToCart}
          disabled={isOutOfStock}
          className="btn-accent flex-1 py-3 px-3 text-xs"
        >
          {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
        </button>

        <button
          type="button"
          onClick={onBuyNow}
          disabled={isOutOfStock}
          className="btn-secondary py-3 px-4 text-xs shrink-0"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
}
