'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Heart, Loader2, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore } from '@/store/cartStore';
import { formatINR } from '@/lib/utils';
import { resolveMediaUrl } from './accountUtils';
import { toast } from 'sonner';

export default function WishlistSection() {
  const [loading, setLoading] = useState(true);
  const items = useWishlistStore((state) => state.items);
  const syncWithBackend = useWishlistStore((state) => state.syncWithBackend);
  const removeItem = useWishlistStore((state) => state.removeItem);

  const addItemToCart = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const hydrateWishlist = useCallback(async () => {
    setLoading(true);
    try {
      await syncWithBackend();
    } finally {
      setLoading(false);
    }
  }, [syncWithBackend]);

  useEffect(() => {
    hydrateWishlist();
  }, [hydrateWishlist]);

  const handleMoveToCart = (item) => {
    const stockCount =
      typeof item.totalStock === 'number'
        ? item.totalStock
        : (item.variants || []).reduce((acc, v) => acc + (v.stock || 0), 0);

    if (stockCount <= 0) {
      toast.error('This piece is currently out of stock.');
      return;
    }

    const variant =
      item.defaultVariant ||
      (item.variants || []).find((v) => (v.stock || 0) > 0) ||
      item.variants?.[0];

    if (!variant) {
      toast.info('Please select your size on the product page.');
      return;
    }

    const image = resolveMediaUrl(item.primaryImage || item.images?.[0]?.url || item.image);
    const price = item.price || variant.priceOverride || item.basePrice || 0;

    addItemToCart({
      productId: item.productId || item.id,
      variantId: variant.id,
      name: item.name,
      title: item.name,
      sku: variant.sku || item.sku,
      color: variant.colorName || variant.color?.name || 'Classic',
      colorName: variant.colorName || variant.color?.name || 'Classic',
      size: variant.sizeName || variant.size?.name || 'Free Size',
      sizeName: variant.sizeName || variant.size?.name || 'Free Size',
      price: Number(price),
      image,
      quantity: 1,
    });

    removeItem(item.id);
    toast.success(`Moved ${item.name} to your shopping bag.`);
    openCart();
  };

  const handleRemove = (item) => {
    removeItem(item.id);
    toast.info(`Removed ${item.name} from wishlist.`);
  };

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-[0_1px_3px_rgba(17,17,17,0.03)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--line)]">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-[#B69A69] font-medium">
            Curated Favourites
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[var(--ink)] mt-0.5">
            My Wishlist ({items.length})
          </h2>
          <p className="text-xs text-[var(--mute)] mt-1">
            Pieces you love, kept ready with live availability.
          </p>
        </div>

        <Link
          href="/collections"
          className="self-start sm:self-center px-5 py-2.5 rounded-lg border border-[var(--ink)]/25 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] transition-colors"
        >
          Browse Collection
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-xl border border-[var(--line)] bg-[var(--bg2)] animate-pulse"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="py-14 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg2)] border border-[var(--line)] flex items-center justify-center text-[var(--text-primary)]">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-xl text-[var(--ink)]">Your wishlist is empty</h3>
            <p className="text-xs text-[var(--mute)] mt-1 max-w-sm mx-auto">
              Save your favourite couture dresses, lehengas, and festive silhouettes while you browse.
            </p>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs uppercase tracking-[0.14em] hover:opacity-90 transition-opacity"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-6">
          {items.map((item) => {
            const imgSrc = resolveMediaUrl(item.primaryImage || item.images?.[0]?.url || item.image);
            const totalStock =
              typeof item.totalStock === 'number'
                ? item.totalStock
                : (item.variants || []).reduce((acc, v) => acc + (v.stock || 0), 0);
            const isOutOfStock = typeof item.inStock === 'boolean' ? !item.inStock : totalStock <= 0;
            const displayPrice = item.price || item.basePrice || 0;

            return (
              <div
                key={item.id}
                className="group rounded-xl border border-[var(--line)] bg-[var(--bg2)]/60 overflow-hidden flex flex-col justify-between transition-all hover:border-[var(--ink)]/35"
              >
                <div>
                  <Link
                    href={`/product/${item.slug || item.id}`}
                    className="relative block aspect-[3/4] bg-[#EFEBE4] overflow-hidden"
                  >
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={item.name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-[var(--mute)]">
                        No Image
                      </div>
                    )}

                    {isOutOfStock ? (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-rose-600 text-white text-xs font-medium uppercase tracking-[0.12em]">
                        Out of Stock
                      </span>
                    ) : (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[var(--text-primary)] text-xs font-medium uppercase tracking-[0.12em]">
                        In Stock
                      </span>
                    )}
                  </Link>

                  <div className="p-4 space-y-1">
                    {item.categoryName && (
                      <p className="text-xs uppercase tracking-[0.16em] text-[var(--mute)]">
                        {item.categoryName}
                      </p>
                    )}
                    <Link
                      href={`/product/${item.slug || item.id}`}
                      className="block text-sm font-medium text-[var(--ink)] hover:text-[#B69A69] transition-colors line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-sm font-medium text-[var(--ink)]">
                      {formatINR(displayPrice)}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleMoveToCart(item)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium uppercase tracking-[0.12em] hover:opacity-90 transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{isOutOfStock ? 'Out of Stock' : 'Move to Cart'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    title="Remove from wishlist"
                    className="p-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--mute)] hover:text-rose-600 hover:border-rose-200 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
