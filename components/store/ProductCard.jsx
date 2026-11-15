'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { useWishlistStore } from '@/store/wishlistStore';
import { toast } from 'sonner';

export default function ProductCard({ product }) {
  const [isHovered, setIsHovered] = useState(false);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist(product.id));

  const primaryImage = product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80';

  const secondaryImage = product.images?.[1]?.url || primaryImage;

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
    if (!isInWishlist) {
      toast.success(`Added ${product.name} to wishlist`);
    } else {
      toast.info(`Removed ${product.name} from wishlist`);
    }
  };

  return (
    <div
      className="group flex flex-col bg-white rounded-xl overflow-hidden border border-rose-light/60 hover:border-rose-gold/40 shadow-sm hover:shadow-rose transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 3:4 Portrait Image Container */}
      <Link href={`/product/${product.slug}`} className="relative aspect-[3/4] w-full overflow-hidden bg-blush/30 block">
        {/* Primary Image */}
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          className={`object-cover object-top transition-transform duration-700 ease-out ${
            isHovered && secondaryImage !== primaryImage ? 'opacity-0' : 'opacity-100'
          } group-hover:scale-105`}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />

        {/* Secondary Image (Hover Swap) */}
        {secondaryImage !== primaryImage && (
          <Image
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            fill
            className={`object-cover object-top transition-opacity duration-700 ease-out ${
              isHovered ? 'opacity-100 scale-105' : 'opacity-0'
            }`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.isNewArrival && (
            <span className="px-2.5 py-0.5 rounded-full bg-burgundy text-white text-[10px] font-bold tracking-wider uppercase shadow-sm">
              New
            </span>
          )}
          {product.isTrending && (
            <span className="px-2.5 py-0.5 rounded-full bg-champagne text-ink text-[10px] font-bold tracking-wider uppercase shadow-sm">
              Trending
            </span>
          )}
        </div>

        {/* Wishlist Heart Button */}
        <button
          onClick={handleWishlistClick}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white text-deep-rose hover:text-burgundy backdrop-blur-sm shadow-sm transition-all duration-200 z-10 hover:scale-110"
          aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isInWishlist ? 'fill-burgundy text-burgundy' : 'text-deep-rose'
            }`}
          />
        </button>
      </Link>

      {/* Product Details */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          {product.category && (
            <span className="text-[10px] sm:text-xs text-deep-rose/70 uppercase tracking-wider font-semibold block mb-1">
              {product.category.name}
            </span>
          )}
          <Link href={`/product/${product.slug}`}>
            <h3 className="font-serif text-sm sm:text-base font-semibold text-ink group-hover:text-burgundy line-clamp-1 transition-colors">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-2.5 flex items-baseline justify-between">
          <span className="font-serif text-sm sm:text-base font-bold text-burgundy">
            {formatINR(product.basePrice)}
          </span>
          <span className="text-[10px] text-ink/50 font-medium">
            (Incl. taxes)
          </span>
        </div>
      </div>
    </div>
  );
}
