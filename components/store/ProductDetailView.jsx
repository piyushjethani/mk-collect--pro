'use client';

import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Share2,
  MessageCircle,
  HelpCircle,
  ChevronRight,
  Play,
  Sparkles,
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCustomerStore } from '@/store/customerStore';
import { checkDeliveryPincode } from '@/services/product.service';
import { toast } from 'sonner';
import SizeGuideModal from './SizeGuideModal';
import ProductCard from './ProductCard';
import InteractiveZoomModal from './InteractiveZoomModal';
import {
  GalleryColorVariantCards,
  ProductVariantControls,
} from './product/VariantSelector';
import ProductPriceBlock, { computeProductPricing } from './product/ProductPriceBlock';
import ProductTabs from './product/ProductTabs';
import ProductDetailsGrid from './product/ProductDetailsGrid';
import ProductTrustBadges from './product/ProductTrustBadges';
import MobileStickyBar from './product/MobileStickyBar';

export default function ProductDetailView({ product }) {
  const [selectedColor, setSelectedColor] = useState(
    product.availableColors?.[0] || null
  );
  const [selectedSize, setSelectedSize] = useState(
    product.availableSizes?.[0] || null
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'care' | 'shipping'
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null); // { serviceable, estimatedDays, message }
  const [isCheckingPincode, setIsCheckingPincode] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isVideoActive, setIsVideoActive] = useState(false);
  const [isZoomModalOpen, setIsZoomModalOpen] = useState(false);

  const router = useRouter();
  const productVideo = product.videos?.[0] || null;

  const addItemToCart = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist(product.id));
  const isCustomerAuthenticated = useCustomerStore((state) => state.isAuthenticated);

  // Check if a color is completely out of stock across all its sizes
  const isColorOutOfStock = useCallback(
    (colorId) => {
      const colorVariants = product.variants?.filter((v) => v.colorId === colorId) || [];
      if (colorVariants.length === 0) return false;
      return colorVariants.every((v) => (v.stock || 0) <= 0);
    },
    [product.variants]
  );

  // Check if total remaining stock for a color is low (1..3 units)
  const isColorLowStock = useCallback(
    (colorId) => {
      const colorVariants = product.variants?.filter((v) => v.colorId === colorId) || [];
      const total = colorVariants.reduce((sum, v) => sum + (v.stock || 0), 0);
      return total > 0 && total <= 3;
    },
    [product.variants]
  );

  // Handle color change with smooth transition and size sync
  const handleSelectColor = (col) => {
    setSelectedColor(col);
    setActiveImageIndex(0);
    setIsVideoActive(false);

    // If currently selected size is out of stock in new color, auto-select first available size
    const currentSizeStock =
      product.variants?.find((v) => v.colorId === col.id && v.sizeId === selectedSize?.id)
        ?.stock || 0;

    if (currentSizeStock <= 0) {
      const firstAvailableSize = product.availableSizes?.find((s) => {
        const v = product.variants?.find(
          (item) => item.colorId === col.id && item.sizeId === s.id
        );
        return (v?.stock || 0) > 0;
      });

      if (firstAvailableSize) {
        setSelectedSize(firstAvailableSize);
      }
    }
  };

  // Filter gallery images by selected color (or show all images)
  const displayImages = useMemo(() => {
    if (!product.images || product.images.length === 0) {
      return [
        {
          id: 'placeholder',
          url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&h=1600&q=85',
          altText: product.name,
        },
      ];
    }
    if (selectedColor) {
      const colorImages = product.images.filter(
        (img) => img.colorId === selectedColor.id
      );
      if (colorImages.length > 0) return colorImages;
    }
    return product.images;
  }, [product.images, selectedColor]);

  // Helper to get descriptive view label for gallery images
  const getViewLabel = (img, idx) => {
    if (img?.altText) {
      if (/front/i.test(img.altText)) return 'Front View';
      if (/side|angle|profile/i.test(img.altText)) return 'Side View';
      if (/back/i.test(img.altText)) return 'Back View';
      if (/detail|fabric|print|gota|zari|lace/i.test(img.altText)) return 'Fabric Detail';
      if (/flare|twirl|ghera/i.test(img.altText)) return 'Flare Twirl';
    }
    return `View ${idx + 1}`;
  };

  // Current active variant based on selectedColor + selectedSize
  const currentVariant = useMemo(() => {
    if (!selectedColor || !selectedSize || !product.variants) return null;
    return product.variants.find(
      (v) => v.colorId === selectedColor.id && v.sizeId === selectedSize.id
    );
  }, [product.variants, selectedColor, selectedSize]);

  const stock = currentVariant ? currentVariant.stock : 0;
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 3;

  // Active price (priceOverride if set, otherwise basePrice)
  const effectivePrice = currentVariant?.priceOverride
    ? Number(currentVariant.priceOverride)
    : Number(product.basePrice);

  const { finalPrice } = computeProductPricing(
    effectivePrice,
    product.discountType,
    product.discountValue
  );

  const buildSelectedCartItem = () => ({
    productId: product.id,
    variantId: currentVariant.id,
    name: product.name,
    title: product.name,
    slug: product.slug,
    sku: currentVariant.sku,
    color: selectedColor.name,
    colorName: selectedColor.name,
    size: selectedSize.name,
    sizeName: selectedSize.name,
    price: finalPrice,
    image: displayImages[0]?.url,
    quantity,
  });

  // Handle Add to Cart
  const handleAddToCart = () => {
    if (!currentVariant || isOutOfStock) {
      toast.error('Please select an in-stock variant.');
      return;
    }

    addItemToCart(buildSelectedCartItem());
    toast.success(`Added ${product.name} in ${selectedColor.name} (${selectedSize.name}) to bag!`);
    openCart();
  };

  // Handle Book Order Now (redirects to /auth if not logged in)
  const handleBookOrderNow = () => {
    if (!currentVariant || isOutOfStock) {
      toast.error('Please select an in-stock variant.');
      return;
    }

    addItemToCart(buildSelectedCartItem());
    if (!isCustomerAuthenticated) {
      toast.info('Please sign in to your account to book your order.');
      router.push('/auth?redirect=/checkout');
      return;
    }
    router.push('/checkout');
  };

  // WhatsApp Enquiry Link
  const handleWhatsAppEnquiry = () => {
    const pageUrl = typeof window !== 'undefined' ? window.location.href : '';
    const message = `Hello Muskan Collection! I am interested in *${product.name}* (SKU: ${
      currentVariant?.sku || product.sku
    }).\nSelected Color: ${selectedColor?.name || 'Default'}\nSelected Size: ${
      selectedSize?.name || 'Default'
    }\nPrice: ${formatINR(effectivePrice)}\nLink: ${pageUrl}`;

    window.open(
      `https://wa.me/919829356967?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  };

  // PIN Code check
  const handlePincodeCheck = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      toast.error('Please enter a valid 6-digit Indian PIN code');
      return;
    }

    setIsCheckingPincode(true);
    try {
      const res = await checkDeliveryPincode(pincode.trim());
      setPincodeStatus(res.data);
    } catch (err) {
      toast.error(err.message || 'Failed to check serviceability');
    } finally {
      setIsCheckingPincode(false);
    }
  };

  // Lens Zoom Mouse Move Handler
  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  // Share action
  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.share) {
      navigator.share({
        title: product.name,
        text: `Look at this gorgeous piece from Muskan Collection: ${product.name}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Product link copied to clipboard!');
    }
  };

  return (
    <div className="bg-[var(--bg)] min-h-screen py-8 sm:py-12 pb-24 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-6 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-[var(--text-primary)] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
          {product.category && (
            <>
              <Link
                href={`/category/${product.category.slug}`}
                className="hover:text-[var(--text-primary)] transition-colors"
              >
                {product.category.name}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
            </>
          )}
          <span className="font-semibold text-[var(--text-primary)] truncate">{product.name}</span>
        </nav>

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-16">
          {/* LEFT: Image Gallery (Thumbnail Strip + Main Large Image) */}
          <div className="lg:col-span-7 flex flex-col gap-4 sticky top-28">
            <div className="flex flex-col-reverse sm:flex-row gap-4 relative">
              {/* Vertical Thumbnail Strip */}
              <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto sm:max-h-[620px] scrollbar-none py-1 sm:py-0">
                {displayImages.map((img, idx) => {
                  const label = getViewLabel(img, idx);
                  return (
                    <button
                      key={img.id || idx}
                      type="button"
                      onClick={() => {
                        setActiveImageIndex(idx);
                        setIsVideoActive(false);
                      }}
                      className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border-2 shrink-0 transition-all group ${
                        !isVideoActive && activeImageIndex === idx
                          ? 'border-burgundy shadow-sm ring-2 ring-burgundy/40 scale-102'
                          : 'border-rose-light hover:border-rose-gold opacity-75 hover:opacity-100'
                      }`}
                      title={label}
                    >
                      <Image
                        src={img.url}
                        alt={`${product.name} - ${label}`}
                        fill
                        className="object-cover object-top"
                        sizes="80px"
                      />
                      <span className="absolute bottom-0 inset-x-0 bg-black/80 backdrop-blur-xs text-xs text-[#F5F1EA] py-0.5 text-center truncate px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {label}
                      </span>
                    </button>
                  );
                })}

                {/* Optional 1 Video Thumbnail */}
                {productVideo && (
                  <button
                    type="button"
                    onClick={() => setIsVideoActive(true)}
                    className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border-2 shrink-0 transition-all group flex flex-col items-center justify-center bg-[#1A1817] ${
                      isVideoActive
                        ? 'border-[var(--text-primary)] shadow-sm ring-2 ring-[var(--gold)]/40'
                        : 'border-[var(--line)] hover:border-[var(--gold)]'
                    }`}
                    title="Play product video"
                  >
                    {productVideo.thumbnail || displayImages[0]?.url ? (
                      <Image
                        src={productVideo.thumbnail || displayImages[0]?.url}
                        alt={`${product.name} video thumbnail`}
                        fill
                        className="object-cover object-top opacity-70 group-hover:opacity-55 transition-opacity"
                        sizes="80px"
                      />
                    ) : null}
                    <div className="relative z-10 w-7 h-7 rounded-full bg-[#111111]/90 text-[#F5F1EA] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                    <span className="relative z-10 text-xs font-bold uppercase tracking-wider text-[#F5F1EA] mt-1 drop-shadow-sm">
                      Video
                    </span>
                  </button>
                )}
              </div>

              {/* Large Main Viewer: Video Player or Amazon Zoomable Image */}
              {isVideoActive && productVideo ? (
                <div className="relative flex-1 aspect-[3/4] rounded-2xl overflow-hidden bg-black border border-rose-light/80 shadow-rose flex items-center justify-center">
                  <video
                    src={productVideo.url}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className="relative flex-1 aspect-[3/4] rounded-2xl overflow-hidden bg-blush/30 border border-rose-light/80 shadow-rose cursor-crosshair group"
                  onMouseEnter={() => setIsZoomed(true)}
                  onMouseLeave={() => setIsZoomed(false)}
                  onMouseMove={handleMouseMove}
                  onClick={() => setIsZoomModalOpen(true)}
                  title="Click to open full zoom view"
                >
                  <Image
                    src={displayImages[activeImageIndex]?.url || displayImages[0]?.url}
                    alt={product.name}
                    fill
                    priority
                    className={`object-cover object-top transition-transform duration-200 ${
                      isZoomed ? 'scale-110 xl:scale-100' : 'scale-100'
                    }`}
                    style={
                      isZoomed
                        ? {
                            transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                          }
                        : undefined
                    }
                    sizes="(max-width: 1024px) 100vw, 55vw"
                  />

                  {/* Amazon-Style Lens Rectangle Overlay (Desktop XL) */}
                  {isZoomed && !isVideoActive && (
                    <div
                      className="hidden xl:block absolute w-36 h-44 border-2 border-burgundy/70 bg-burgundy/15 pointer-events-none rounded-lg shadow-sm z-20 backdrop-blur-[0.5px]"
                      style={{
                        left: `clamp(0px, calc(${zoomPos.x}% - 72px), calc(100% - 144px))`,
                        top: `clamp(0px, calc(${zoomPos.y}% - 88px), calc(100% - 176px))`,
                      }}
                    />
                  )}

                  {/* Top Corner View Tag */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[var(--surface)]/95 backdrop-blur-sm text-xs font-semibold text-[var(--text-primary)] border border-[var(--line)] uppercase tracking-wider shadow-xs pointer-events-none z-10">
                    {getViewLabel(displayImages[activeImageIndex] || displayImages[0], activeImageIndex)}
                  </div>

                  {/* Amazon-Style Magnification Flyout Panel (Desktop XL) */}
                  {isZoomed && !isVideoActive && (
                    <div className="hidden xl:block absolute left-[103%] top-0 w-[520px] h-[550px] z-40 bg-[var(--surface)] border-2 border-[var(--line)] rounded-2xl overflow-hidden shadow-2xl pointer-events-none">
                      <div
                        className="w-full h-full relative"
                        style={{
                          backgroundImage: `url(${displayImages[activeImageIndex]?.url || displayImages[0]?.url})`,
                          backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                          backgroundSize: '280%',
                          backgroundRepeat: 'no-repeat',
                        }}
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-sm text-xs text-[#F5F1EA] font-semibold flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-champagne" />
                        <span>2.8x Fabric Inspection</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick Color Switcher Under Gallery */}
            <GalleryColorVariantCards
              availableColors={product.availableColors}
              selectedColor={selectedColor}
              onSelectColor={handleSelectColor}
              isColorOutOfStock={isColorOutOfStock}
              isColorLowStock={isColorLowStock}
              images={product.images}
            />
          </div>

          {/* RIGHT: Product Details & Controls */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            {/* Brand, Action Row & Title */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-[0.08em] text-[var(--text-label)] font-semibold bg-[var(--surface-raised)] px-3 py-1 rounded-full border border-[var(--border)]">
                  Couture
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleShare}
                    className="w-10 h-10 grid place-items-center rounded-full bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:text-[var(--text-heading)] transition-colors border border-[var(--border)]"
                    title="Share design"
                    aria-label="Share design"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleWishlist(product)}
                    className="w-10 h-10 grid place-items-center rounded-full bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors border border-[var(--border)]"
                    title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                    aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isInWishlist ? 'fill-[var(--accent)] text-[var(--accent)]' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              <h1 className="font-serif text-[clamp(32px,3.2vw,42px)] font-semibold text-[var(--text-heading)] leading-tight">
                {product.name}
              </h1>

              {product.shortDescription && (
                <p className="text-[15px] text-[var(--text-body)] font-normal mt-2 leading-[1.7]">
                  {product.shortDescription}
                </p>
              )}
            </div>

            {/* Price Block */}
            <ProductPriceBlock
              effectivePrice={effectivePrice}
              discountType={product.discountType}
              discountValue={product.discountValue}
            />

            {/* Variant Swatches, Size Chips & Quantity Stepper */}
            <ProductVariantControls
              availableColors={product.availableColors}
              availableSizes={product.availableSizes}
              variants={product.variants}
              selectedColor={selectedColor}
              selectedSize={selectedSize}
              onSelectColor={handleSelectColor}
              onSelectSize={setSelectedSize}
              onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
              isColorOutOfStock={isColorOutOfStock}
              quantity={quantity}
              stock={stock}
              onChangeQuantity={setQuantity}
            />

            {/* Action Buttons: Accent CTA (Add to Cart), Book Order Now & WhatsApp Enquiry */}
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="btn-accent w-full"
                >
                  {isOutOfStock ? 'Currently Sold Out' : 'Add to Cart'}
                </button>

                <button
                  onClick={handleBookOrderNow}
                  disabled={isOutOfStock}
                  className="btn-primary w-full"
                >
                  Book Order Now
                </button>
              </div>

              <button
                onClick={handleWhatsAppEnquiry}
                className="w-full py-3.5 rounded-lg bg-[#1F8B4C] hover:bg-[#19753F] text-white text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 stroke-[1.8]" />
                <span>Enquire on WhatsApp</span>
              </button>

              <div className="text-center pt-1">
                <button
                  onClick={handleWhatsAppEnquiry}
                  className="text-sm text-[var(--accent-soft)] hover:underline inline-flex items-center gap-1.5 font-medium"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Ask for Custom Stitching or Sizing Details</span>
                </button>
              </div>
            </div>

            {/* Delivery PIN Code Serviceability Check */}
            <div className="pt-4 border-t border-[var(--border)] space-y-2.5">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.08em] font-semibold text-[var(--text-label)]">
                <span>Check Delivery</span>
                <span className="text-xs font-medium normal-case tracking-normal text-[var(--success-text)]">
                  Free shipping over ₹25,000
                </span>
              </div>
              <form onSubmit={handlePincodeCheck} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter 6-digit PIN code"
                  className="flex-1 px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[15px] text-[var(--text-body)] placeholder:text-[var(--text-muted)] focus:border-[var(--gold)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isCheckingPincode}
                  className="btn-secondary py-2.5 px-5 text-xs"
                >
                  {isCheckingPincode ? 'Checking...' : 'Check'}
                </button>
              </form>

              {pincodeStatus && (
                <div
                  className={`p-3 rounded-lg text-xs mt-2 ${
                    pincodeStatus.serviceable
                      ? 'bg-[var(--success-bg)] text-[var(--success-text)] border border-emerald-400/30'
                      : 'bg-[var(--danger-bg)] text-[var(--danger-text)] border border-rose-400/30'
                  }`}
                >
                  <p className="font-semibold">{pincodeStatus.message}</p>
                  {pincodeStatus.serviceable && (
                    <p className="text-xs mt-0.5">
                      Estimated Delivery: {pincodeStatus.estimatedDays} via{' '}
                      {pincodeStatus.courierPartner}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Trust Badges Strip */}
            <ProductTrustBadges />
          </div>
        </div>

        {/* TABBED SPECIFICATIONS SECTION */}
        <ProductTabs activeTab={activeTab} onChangeTab={setActiveTab}>
          <ProductDetailsGrid product={product} activeTab={activeTab} />
        </ProductTabs>

        {/* RELATED PRODUCTS ("You May Also Adore") */}
        {product.relatedProducts && product.relatedProducts.length > 0 && (
          <div className="mb-14">
            <div className="text-center mb-10">
              <h2 className="font-serif text-[clamp(24px,3vw,28px)] font-semibold text-[var(--text-heading-sub)] tracking-[0.02em]">
                You May Also Adore
              </h2>
              <p className="font-serif italic text-[15px] text-[var(--text-muted)] mt-1">
                Coordinating heirlooms from our atelier
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {product.relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Add to Cart / Buy Now Bar */}
      <MobileStickyBar
        price={finalPrice}
        isOutOfStock={isOutOfStock}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBookOrderNow}
      />

      {/* Amazon-Style Interactive Fullscreen Zoom Modal */}
      <InteractiveZoomModal
        isOpen={isZoomModalOpen}
        onClose={() => setIsZoomModalOpen(false)}
        images={displayImages}
        activeImageIndex={activeImageIndex}
        setActiveImageIndex={setActiveImageIndex}
        productName={product.name}
        colorName={selectedColor?.name || ''}
      />

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
      />

      {/* JSON-LD Schema for Google Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org/',
            '@type': 'Product',
            name: product.name,
            image: displayImages.map((img) => img.url),
            description: product.shortDescription || product.description,
            sku: product.sku,
            brand: {
              '@type': 'Brand',
              name: 'Muskan Collection',
            },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: effectivePrice,
              availability:
                stock > 0
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              seller: {
                '@type': 'Organization',
                name: 'Muskan Collection',
              },
            },
          }),
        }}
      />
    </div>
  );
}
