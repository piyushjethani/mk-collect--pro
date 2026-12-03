'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart, Trash2, ShoppingBag, Sparkles, ArrowRight } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore } from '@/store/cartStore';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

export default function WishlistPage() {
  const items = useWishlistStore((state) => state.items);
  const removeItem = useWishlistStore((state) => state.removeItem);
  const addItemToCart = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const handleMoveToCart = (product) => {
    // Check if product has variants
    const variant = product.variants && product.variants.length > 0
      ? product.variants.find((v) => v.stock > 0) || product.variants[0]
      : null;

    if (!variant) {
      toast.error('This product is currently out of stock');
      return;
    }

    const cartItem = {
      productId: product.id,
      variantId: variant.id,
      title: product.title,
      slug: product.slug,
      price: variant.priceOverride || product.basePrice,
      image: product.primaryImage?.url || product.images?.[0]?.url || '/logo/brand-emblem.jpg',
      sizeName: variant.size?.name || 'Standard',
      colorName: variant.color?.name || 'Original',
      sku: variant.sku,
      maxStock: variant.stock,
      quantity: 1,
    };

    addItemToCart(cartItem);
    removeItem(product.id);
    toast.success(`Moved "${product.title}" to your Shopping Bag!`);
    openCart();
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 bg-offwhite">
        <div className="max-w-md w-full text-center bg-white p-8 sm:p-12 rounded-2xl border border-rose-light shadow-sm">
          <div className="w-20 h-20 rounded-full bg-blush/60 flex items-center justify-center mx-auto mb-6 text-burgundy">
            <Heart className="w-10 h-10 stroke-[1.5]" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy mb-2">
            Your Wishlist is Empty
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mb-8 leading-relaxed">
            Curate your personal collection of timeless Indian ethnic ensembles. Click the heart icon on any outfit to save it here.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/new-arrivals"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-burgundy hover:bg-deep-rose text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-champagne" />
              Explore New Arrivals
            </Link>
            <Link
              href="/collections"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-rose-light/50 hover:bg-rose-light text-burgundy text-sm font-semibold transition-colors"
            >
              Browse Categories
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-offwhite min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] uppercase tracking-widest mb-2 font-medium">
            <Link href="/" className="hover:text-[var(--text-primary)]">Home</Link>
            <span>/</span>
            <span className="text-burgundy font-semibold">Wishlist</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">
              My Saved Ensembles
            </h1>
            <span className="text-sm text-[var(--text-secondary)]">
              {items.length} {items.length === 1 ? 'item' : 'items'} saved in your wishlist
            </span>
          </div>
        </div>

        {/* Wishlist Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.map((product) => {
            const primaryImg = product.primaryImage?.url || product.images?.[0]?.url || '/logo/brand-emblem.jpg';
            const price = product.basePrice || product.price || 0;
            const originalPrice = product.mrp || product.originalPrice || 0;
            const discountPercent = originalPrice > price
              ? Math.round(((originalPrice - price) / originalPrice) * 100)
              : null;

            return (
              <div
                key={product.id}
                className="group relative bg-white rounded-xl overflow-hidden border border-rose-light shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                {/* 3:4 Portrait Image Container */}
                <Link
                  href={`/product/${product.slug}`}
                  className="relative aspect-[3/4] w-full bg-blush/30 overflow-hidden block"
                >
                  <Image
                    src={primaryImg}
                    alt={product.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />

                  {/* Badges */}
                  <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                    {product.isNew && (
                      <span className="bg-burgundy text-white text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        New
                      </span>
                    )}
                    {discountPercent && (
                      <span className="bg-champagne text-ink text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {discountPercent}% Off
                      </span>
                    )}
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      removeItem(product.id);
                      toast.info(`Removed "${product.title}" from wishlist`);
                    }}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center shadow-md transition-colors z-10"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Link>

                {/* Details */}
                <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="text-xs text-[var(--text-muted)] uppercase tracking-widest font-semibold mb-1">
                      {product.category?.name || 'Couture'}
                    </div>
                    <Link
                      href={`/product/${product.slug}`}
                      className="font-serif text-sm sm:text-base font-bold text-burgundy hover:text-[var(--text-primary)] transition-colors line-clamp-1"
                    >
                      {product.title}
                    </Link>

                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xs sm:text-sm font-bold text-burgundy">
                        {formatINR(price)}
                      </span>
                      {originalPrice > price && (
                        <span className="text-xs text-[var(--text-muted)] line-through">
                          {formatINR(originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Button: Move to Bag */}
                  <button
                    onClick={() => handleMoveToCart(product)}
                    className="w-full mt-3 py-2 px-3 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Move to Bag
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}