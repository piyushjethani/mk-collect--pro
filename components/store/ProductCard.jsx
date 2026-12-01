'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { formatINR } from '@/lib/utils';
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

  return (
    <article
      className="group flex flex-col rv"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Portrait Container matching .card-p .im */}
      <div className="relative aspect-[3/4] w-full rounded-[12px] overflow-hidden bg-[#f1ece4]/45">
        <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
          {/* Primary Image */}
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            className={`object-cover object-top transition-all duration-[800ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
              isHovered && secondaryImage !== primaryImage ? 'opacity-0' : 'opacity-100'
            } group-hover:scale-[1.05]`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />

          {/* Secondary Image (Hover Swap) */}
          {secondaryImage !== primaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              fill
              className={`object-cover object-top transition-all duration-[800ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
                isHovered ? 'opacity-100 scale-[1.05]' : 'opacity-0'
              }`}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          )}
        </Link>

        {/* Minimal Editorial Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {product.isNewArrival && (
            <span className="px-2 py-0.5 bg-[#1a1816]/85 text-[#fbf9f6] cap text-[9px]">
              New
            </span>
          )}
          {product.isTrending && (
            <span className="px-2 py-0.5 bg-[#b08d4f] text-[#fbf9f6] cap text-[9px]">
              Trending
            </span>
          )}
        </div>

        {/* Wishlist Heart Button matching .heart */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-pressed={isInWishlist}
          aria-label={isInWishlist ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 z-10 w-[34px] h-[34px] grid place-items-center rounded-full bg-[#fbf9f6]/90 transition-all duration-200 hover:scale-105 ${
            isInWishlist
              ? 'opacity-100 text-[#b4303c]'
              : 'opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 text-[#1a1816]'
          }`}
        >
          <Heart
            className={`w-4 h-4 stroke-[1.5] transition-colors ${
              isInWishlist ? 'fill-[#b4303c] text-[#b4303c]' : ''
            }`}
          />
        </button>

        {/* Desktop Slide-Up Quick Action Bar (.quick) */}
        <button
          type="button"
          onClick={handleQuickAdd}
          className="hidden md:block absolute left-2.5 right-2.5 bottom-2.5 z-10 bg-[var(--btn)] hover:opacity-90 text-[var(--btnink)] py-2.5 text-center cap text-[10px] translate-y-[135%] group-hover:translate-y-0 focus-visible:translate-y-0 transition-transform duration-300"
        >
          Add to Bag
        </button>
      </div>

      {/* Mobile Touch Add to Bag button (matches @media (hover:none) in reference) */}
      <button
        type="button"
        onClick={handleQuickAdd}
        className="md:hidden mt-2.5 w-full bg-[var(--btn)] text-[var(--btnink)] py-2.5 text-center cap text-[10px]"
      >
        Add to Bag
      </button>

      {/* Centered Editorial Metadata (.card-p .m) */}
      <div className="text-center pt-3.5 px-1">
        {product.category && (
          <p className="cap text-[10px] text-[#6f6a63] mb-0.5">
            {product.category.name}
          </p>
        )}
        <Link href={`/product/${product.slug}`}>
          <p className="font-serif text-base sm:text-[17px] font-normal text-[#1a1816] group-hover:text-[#b08d4f] line-clamp-1 transition-colors">
            {product.name}
          </p>
        </Link>
        <p className="text-sm text-[#1a1816] font-light mt-0.5">
          {formatINR(product.basePrice)}
        </p>
      </div>
    </article>
  );
}
