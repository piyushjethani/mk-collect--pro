'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { computeProductPricing } from './product/ProductPriceBlock';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'sonner';

export default function ProductCard({ product }) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist(product.id));
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80';

  const secondaryImage = product.images?.[1]?.url || primaryImage;

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
    if (!isInWishlist) {
      toast.success(`Saved ${product.name} to wishlist`);
    } else {
      toast.info(`Removed ${product.name} from wishlist`);
    }
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const firstInStockVariant =
      product.variants?.find((v) => (v.stock || 0) > 0) || product.variants?.[0];

    if (!firstInStockVariant || (firstInStockVariant.stock || 0) <= 0) {
      router.push(`/product/${product.slug}`);
      return;
    }

    const effectivePrice = firstInStockVariant.priceOverride
      ? Number(firstInStockVariant.priceOverride)
      : Number(product.basePrice);

    addItem({
      productId: product.id,
      variantId: firstInStockVariant.id,
      name: product.name,
      title: product.name,
      sku: firstInStockVariant.sku || product.sku,
      color: firstInStockVariant.color?.name || 'Classic',
      colorName: firstInStockVariant.color?.name || 'Classic',
      size: firstInStockVariant.size?.name || 'Free Size',
      sizeName: firstInStockVariant.size?.name || 'Free Size',
      price: effectivePrice,
      image: primaryImage,
      quantity: 1,
    });

    toast.success(`Added ${product.name} to bag`);
    openCart();
  };

  const pricing = computeProductPricing(
    product.basePrice,
    product.discountType,
    product.discountValue
  );

  return (
    <article
      className="group flex flex-col rv"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Portrait Container 3:4 Ratio */}
      <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-[var(--surface-raised)] border border-[var(--border)] shadow-sm group-hover:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] transition-shadow duration-250">
        <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
          {/* Primary Image */}
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            className={`object-cover object-top transition-all duration-250 ease-out motion-reduce:transition-none ${
              isHovered && secondaryImage !== primaryImage ? 'opacity-0' : 'opacity-100'
            } group-hover:scale-[1.04]`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />

          {/* Secondary Image (Hover Swap) */}
          {secondaryImage !== primaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              fill
              className={`object-cover object-top transition-all duration-250 ease-out motion-reduce:transition-none ${
                isHovered ? 'opacity-100 scale-[1.04]' : 'opacity-0'
              }`}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          )}
        </Link>

        {/* Minimal Editorial Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          {product.isNewArrival && (
            <span className="px-2.5 py-1 rounded-md bg-[#0A0908]/90 border border-[rgba(212,175,55,0.4)] text-[#F5F1EA] text-xs font-semibold uppercase tracking-[0.08em]">
              New
            </span>
          )}
          {product.isTrending && (
            <span className="px-2.5 py-1 rounded-md bg-[#D4AF37] text-[#111111] text-xs font-semibold uppercase tracking-[0.08em]">
              Trending
            </span>
          )}
          {pricing.hasDiscount && pricing.percentOff > 0 && (
            <span className="px-2.5 py-1 rounded-md bg-[var(--accent)] text-white text-xs font-semibold uppercase tracking-[0.06em]">
              {pricing.percentOff}% OFF
            </span>
          )}
        </div>

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-pressed={isInWishlist}
          aria-label={isInWishlist ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 z-10 w-9 h-9 grid place-items-center rounded-full bg-[var(--surface)]/95 border border-[var(--border)] shadow-sm transition-all duration-200 hover:scale-105 ${
            isInWishlist
              ? 'opacity-100 text-[var(--accent)]'
              : 'opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 text-[var(--text-primary)]'
          }`}
        >
          <Heart
            className={`w-4 h-4 stroke-[1.7] transition-colors ${
              isInWishlist ? 'fill-[var(--accent)] text-[var(--accent)]' : ''
            }`}
          />
        </button>

        {/* Desktop Slide-Up Crimson Accent CTA */}
        <button
          type="button"
          onClick={handleQuickAdd}
          className="hidden md:block absolute left-3 right-3 bottom-3 z-10 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white py-2.5 rounded-lg text-center text-xs font-semibold uppercase tracking-[0.08em] translate-y-[140%] group-hover:translate-y-0 focus-visible:translate-y-0 transition-transform duration-250 shadow-md"
        >
          Add to Bag
        </button>
      </div>

      {/* Mobile Touch Add to Bag button */}
      <button
        type="button"
        onClick={handleQuickAdd}
        className="md:hidden mt-3 w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white py-2.5 rounded-lg text-center text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
      >
        Add to Bag
      </button>

      {/* Centered Editorial Metadata */}
      <div className="text-center pt-4 px-1 space-y-1">
        {product.category && (
          <p className="text-xs uppercase tracking-[0.08em] font-semibold text-[var(--text-muted)]">
            {product.category.name}
          </p>
        )}
        <Link href={`/product/${product.slug}`} className="block">
          <h3 className="font-serif text-[17px] sm:text-[18px] font-semibold text-[var(--text-heading)] group-hover:text-[var(--gold-text)] line-clamp-1 transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center justify-center gap-2 text-[15px]">
          {pricing.hasDiscount ? (
            <>
              <span className="font-semibold text-[var(--gold-text)]">
                {formatINR(pricing.finalPrice)}
              </span>
              <span className="text-xs text-[var(--text-muted)] line-through">
                {formatINR(pricing.mrp)}
              </span>
            </>
          ) : (
            <span className="font-semibold text-[var(--text-heading)]">
              {formatINR(pricing.finalPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
