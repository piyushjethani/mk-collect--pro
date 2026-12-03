'use client';

import { formatINR } from '@/lib/utils';

export function computeProductPricing(effectivePrice, discountType, discountValue) {
  const mrp = Number(effectivePrice) || 0;
  const val = Number(discountValue) || 0;

  if (discountType === 'PERCENT' && val > 0 && val < 100) {
    const discounted = Math.max(0, Math.round(mrp * (1 - val / 100)));
    return {
      hasDiscount: discounted < mrp,
      finalPrice: discounted,
      mrp,
      percentOff: Math.round(val),
    };
  }

  if (discountType === 'FLAT' && val > 0 && val < mrp) {
    const discounted = Math.max(0, Math.round(mrp - val));
    const pct = mrp > 0 ? Math.round((val / mrp) * 100) : 0;
    return {
      hasDiscount: discounted < mrp,
      finalPrice: discounted,
      mrp,
      percentOff: pct,
    };
  }

  return {
    hasDiscount: false,
    finalPrice: mrp,
    mrp,
    percentOff: 0,
  };
}

export default function ProductPriceBlock({
  effectivePrice,
  discountType = 'NONE',
  discountValue = 0,
}) {
  const { hasDiscount, finalPrice, mrp, percentOff } = computeProductPricing(
    effectivePrice,
    discountType,
    discountValue
  );

  return (
    <div className="p-4 sm:p-5 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-sm flex flex-wrap items-baseline gap-3">
      {hasDiscount ? (
        <>
          <span className="font-serif text-3xl sm:text-[34px] font-semibold text-[var(--gold-text)] leading-none">
            {formatINR(finalPrice)}
          </span>
          <span className="text-base text-[var(--text-muted)] line-through font-normal">
            {formatINR(mrp)}
          </span>
          {percentOff > 0 && (
            <span className="px-2.5 py-1 rounded-md bg-[var(--accent)] text-white text-xs font-semibold tracking-[0.06em] uppercase">
              {percentOff}% OFF
            </span>
          )}
        </>
      ) : (
        <span className="font-serif text-3xl sm:text-[34px] font-semibold text-[var(--text-heading)] leading-none">
          {formatINR(finalPrice)}
        </span>
      )}
      <span className="text-xs text-[var(--text-muted)] font-medium">
        (Incl. of all taxes)
      </span>
    </div>
  );
}
