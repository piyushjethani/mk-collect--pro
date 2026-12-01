'use client';

import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Share2,
  Check,
  Truck,
  RotateCcw,
  ShieldCheck,
  MessageCircle,
  HelpCircle,
  ChevronRight,
  ZoomIn,
  Play,
  Video,
  Sparkles,
  Layers,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCustomerStore } from '@/store/customerStore';
import { checkDeliveryPincode } from '@/services/product.service';
import { toast } from 'sonner';
import SizeGuideModal from './SizeGuideModal';
import ProductCard from './ProductCard';
import InteractiveZoomModal from './InteractiveZoomModal';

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
    price: effectivePrice,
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
    <div className="bg-offwhite min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs text-deep-rose/70 mb-6 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-burgundy transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-rose-gold/70" />
          {product.category && (
            <>
              <Link
                href={`/category/${product.category.slug}`}
                className="hover:text-burgundy transition-colors"
              >
                {product.category.name}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-rose-gold/70" />
            </>
          )}
          <span className="font-semibold text-burgundy truncate">{product.name}</span>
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
                      <span className="absolute bottom-0 inset-x-0 bg-black/75 backdrop-blur-xs text-[9px] text-white py-0.5 text-center truncate px-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
                    className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border-2 shrink-0 transition-all group flex flex-col items-center justify-center bg-stone-900 ${
                      isVideoActive
                        ? 'border-burgundy shadow-sm ring-2 ring-burgundy/40 scale-102'
                        : 'border-rose-light hover:border-rose-gold opacity-85 hover:opacity-100'
                    }`}
                    title="Play product video"
                  >
                    {productVideo.thumbnail || displayImages[0]?.url ? (
                      <Image
                        src={productVideo.thumbnail || displayImages[0]?.url}
                        alt={`${product.name} video thumbnail`}
                        fill
                        className="object-cover object-top opacity-60 group-hover:opacity-40 transition-opacity"
                        sizes="80px"
                      />
                    ) : null}
                    <div className="relative z-10 w-7 h-7 rounded-full bg-burgundy/90 text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                      <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                    </div>
                    <span className="relative z-10 text-[9px] font-bold uppercase tracking-wider text-white mt-1 drop-shadow-sm">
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
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-bold text-burgundy border border-rose-light uppercase tracking-wider shadow-xs pointer-events-none z-10">
                    {getViewLabel(displayImages[activeImageIndex] || displayImages[0], activeImageIndex)}
                  </div>

                  {/* Amazon-Style Magnification Flyout Panel (Desktop XL) */}
                  {isZoomed && !isVideoActive && (
                    <div className="hidden xl:block absolute left-[103%] top-0 w-[520px] h-[550px] z-40 bg-white border-2 border-rose-light/90 rounded-2xl overflow-hidden shadow-2xl pointer-events-none">
                      <div
                        className="w-full h-full relative"
                        style={{
                          backgroundImage: `url(${displayImages[activeImageIndex]?.url || displayImages[0]?.url})`,
                          backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                          backgroundSize: '280%',
                          backgroundRepeat: 'no-repeat',
                        }}
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-sm text-[10px] text-white font-semibold flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-champagne" />
                        <span>2.8x Fabric Inspection</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick Color Switcher Under Gallery (Requirement: Display below the product image) */}
            {product.availableColors && product.availableColors.length > 1 && (
              <div className="p-3.5 rounded-2xl bg-white border border-rose-light shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-burgundy" />
                    <span>Available Colors:</span>
                    <span className="text-burgundy font-serif font-bold text-sm">
                      {selectedColor?.name}
                    </span>
                  </span>
                  <span className="text-[11px] text-deep-rose/70 font-medium">
                    {product.availableColors.length} variations
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {product.availableColors.map((col) => {
                    const isSelected = selectedColor?.id === col.id;
                    const isOOS = isColorOutOfStock(col.id);
                    const colorSampleImg = product.images?.find((img) => img.colorId === col.id)?.url;

                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => handleSelectColor(col)}
                        className={`p-2 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                          isSelected
                            ? 'border-burgundy bg-blush/35 ring-2 ring-burgundy/25 shadow-xs'
                            : 'border-rose-light/70 bg-white hover:border-burgundy/40 hover:bg-blush/10'
                        } ${isOOS ? 'opacity-50' : ''}`}
                      >
                        {colorSampleImg ? (
                          <div className="relative w-8 h-10 rounded-md overflow-hidden shrink-0 border border-rose-light/60">
                            <Image
                              src={colorSampleImg}
                              alt={col.name}
                              fill
                              className="object-cover object-top"
                              sizes="32px"
                            />
                          </div>
                        ) : (
                          <span
                            className="w-6 h-6 rounded-full shrink-0 border border-black/15 shadow-2xs"
                            style={{ backgroundColor: col.hex }}
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-ink truncate leading-tight">{col.name}</p>
                          <p
                            className={`text-[10px] font-medium mt-0.5 ${
                              isOOS ? 'text-rose-600' : 'text-emerald-700'
                            }`}
                          >
                            {isOOS ? 'Sold Out' : 'In Stock'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Product Details & Controls */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            {/* Brand, Action Row & Title */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-[0.2em] text-deep-rose font-bold bg-blush px-3 py-1 rounded-full border border-rose-light">
                  Couture
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleShare}
                    className="p-2 rounded-full bg-white hover:bg-blush text-deep-rose transition-colors border border-rose-light"
                    title="Share design"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleWishlist(product)}
                    className="p-2 rounded-full bg-white hover:bg-blush text-deep-rose transition-colors border border-rose-light"
                    title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isInWishlist ? 'fill-burgundy text-burgundy' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink leading-tight">
                {product.name}
              </h1>

              {product.shortDescription && (
                <p className="text-xs sm:text-sm text-ink/70 font-light mt-1.5 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}
            </div>

            {/* Price Box */}
            <div className="p-4 rounded-xl bg-white border border-rose-light/80 shadow-sm flex items-baseline gap-3">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
                {formatINR(effectivePrice)}
              </span>
              <span className="text-xs text-deep-rose/80 font-medium">
                (Incl. of all taxes)
              </span>
            </div>

            {/* Color Swatches Near Title (Requirement: Display clickable color swatches near title) */}
            {product.availableColors && product.availableColors.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                    <span>Colour:</span>
                    <span className="text-burgundy font-serif font-bold text-sm">
                      {selectedColor?.name}
                    </span>
                    {isColorOutOfStock(selectedColor?.id) && (
                      <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                        Out of Stock
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] text-deep-rose/70 font-medium">
                    {product.availableColors.length}{' '}
                    {product.availableColors.length === 1 ? 'color' : 'colors'} available
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {product.availableColors.map((col) => {
                    const isSelected = selectedColor?.id === col.id;
                    const isOOS = isColorOutOfStock(col.id);

                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => handleSelectColor(col)}
                        className={`group relative flex items-center gap-2 px-3 py-1.5 rounded-full border-2 transition-all ${
                          isSelected
                            ? 'border-burgundy bg-blush/40 ring-2 ring-burgundy/20 scale-105 shadow-xs'
                            : 'border-rose-light bg-white hover:border-burgundy/40 hover:bg-blush/10'
                        } ${isOOS ? 'opacity-50' : ''}`}
                        title={`${col.name}${isOOS ? ' (Out of stock)' : ''}`}
                      >
                        {/* Swatch circle with checkmark or strike */}
                        <span
                          className="relative w-5 h-5 rounded-full border border-black/15 shadow-2xs shrink-0 flex items-center justify-center overflow-hidden"
                          style={{ backgroundColor: col.hex }}
                        >
                          {isSelected && !isOOS && (
                            <Check
                              className={`w-3 h-3 ${
                                col.hex.toLowerCase() === '#ffffff' ||
                                col.hex.toLowerCase() === '#fffff0'
                                  ? 'text-ink'
                                  : 'text-white'
                              }`}
                            />
                          )}
                          {isOOS && (
                            <span className="absolute w-[140%] h-[1.5px] bg-red-500 rotate-45 pointer-events-none" />
                          )}
                        </span>

                        {/* Color Name Beside Swatch */}
                        <span
                          className={`text-xs font-semibold ${
                            isSelected ? 'text-burgundy' : 'text-ink/80'
                          }`}
                        >
                          {col.name}
                        </span>

                        {isOOS && (
                          <span className="text-[9px] uppercase font-bold text-rose-500 bg-rose-50 px-1 rounded">
                            Out
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Chips */}
            {product.availableSizes && product.availableSizes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink">
                    Size: <span className="text-burgundy">{selectedSize?.name}</span>
                  </span>
                  <button
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-xs text-burgundy hover:underline font-semibold"
                  >
                    Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.availableSizes.map((s) => {
                    const isSelected = selectedSize?.id === s.id;
                    const variantForSize = product.variants?.find(
                      (v) =>
                        v.sizeId === s.id &&
                        (!selectedColor || v.colorId === selectedColor.id)
                    );
                    const sizeStock = variantForSize ? variantForSize.stock : 0;
                    const disabled = sizeStock <= 0;

                    return (
                      <button
                        key={s.id}
                        disabled={disabled}
                        onClick={() => setSelectedSize(s)}
                        className={`min-w-[48px] py-2 px-3 text-xs rounded-lg border font-semibold transition-all relative ${
                          disabled
                            ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed line-through'
                            : isSelected
                            ? 'bg-burgundy text-white border-burgundy shadow-sm'
                            : 'border-rose-light bg-white text-ink/80 hover:border-burgundy'
                        }`}
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Stepper & Stock Status */}
            <div className="flex items-center gap-4 pt-1">
              <div className="flex items-center border border-rose-light rounded-lg overflow-hidden bg-white">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2 text-sm text-ink/70 hover:bg-blush hover:text-burgundy font-bold transition-colors"
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <span className="px-4 py-2 text-xs font-bold text-ink min-w-[36px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                  className="px-3.5 py-2 text-sm text-ink/70 hover:bg-blush hover:text-burgundy font-bold transition-colors"
                  disabled={quantity >= stock}
                >
                  +
                </button>
              </div>

              {/* Stock Status Badge */}
              {isOutOfStock ? (
                <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-full border border-rose-200">
                  Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
                  Only {stock} Left in Stock
                </span>
              ) : (
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  ✓ In Stock
                </span>
              )}
            </div>

            {/* Action Buttons: Add to Cart, Book Order Now & WhatsApp Enquiry */}
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="atelier-btn w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isOutOfStock ? 'Currently Sold Out' : 'Add to Cart'}
                </button>

                <button
                  onClick={handleBookOrderNow}
                  disabled={isOutOfStock}
                  className="w-full py-3.5 px-6 border border-[var(--btn)] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] cap text-[11px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Book Order Now
                </button>
              </div>

              <button
                onClick={handleWhatsAppEnquiry}
                className="w-full py-3.5 bg-[#25a35a] hover:bg-[#1e8a4b] text-white cap text-[11px] transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 stroke-[1.6]" />
                <span>Enquire on WhatsApp</span>
              </button>

              <div className="text-center">
                <button
                  onClick={handleWhatsAppEnquiry}
                  className="text-xs text-deep-rose hover:text-burgundy hover:underline inline-flex items-center gap-1 font-medium"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Ask for Custom Stitching or Sizing Details</span>
                </button>
              </div>
            </div>

            {/* Delivery PIN Code Serviceability Check */}
            <div className="pt-4 border-t border-rose-light/70 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-ink">
                <span>Check Delivery</span>
                <span className="text-[11px] font-normal text-emerald-700">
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
                  className="flex-1 px-3.5 py-2 rounded-lg border border-rose-light bg-white text-xs text-ink focus:border-burgundy focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isCheckingPincode}
                  className="px-5 py-2 rounded-lg bg-burgundy text-white text-xs font-semibold hover:bg-deep-rose transition-colors disabled:opacity-50"
                >
                  {isCheckingPincode ? 'Checking...' : 'Check'}
                </button>
              </form>

              {pincodeStatus && (
                <div
                  className={`p-3 rounded-lg text-xs mt-2 ${
                    pincodeStatus.serviceable
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  <p className="font-semibold">{pincodeStatus.message}</p>
                  {pincodeStatus.serviceable && (
                    <p className="text-[11px] mt-0.5">
                      Estimated Delivery: {pincodeStatus.estimatedDays} via{' '}
                      {pincodeStatus.courierPartner}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Trust Badges Strip */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-rose-light/50 text-center text-[11px] text-ink/70">
              <div className="p-2 rounded bg-blush/30 flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-burgundy" />
                <span>100% Authentic</span>
              </div>
              <div className="p-2 rounded bg-blush/30 flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-burgundy" />
                <span>Pan India Insured</span>
              </div>
              <div className="p-2 rounded bg-blush/30 flex flex-col items-center gap-1">
                <RotateCcw className="w-4 h-4 text-burgundy" />
                <span>Easy Exchange</span>
              </div>
            </div>
          </div>
        </div>

        {/* TABBED SPECIFICATIONS SECTION */}
        <div className="mb-20 bg-white rounded-2xl border border-rose-light/80 shadow-sm overflow-hidden">
          {/* Tab Headers */}
          <div className="flex border-b border-rose-light bg-blush/20 text-xs sm:text-sm font-semibold">
            <button
              onClick={() => setActiveTab('details')}
              className={`py-4 px-6 border-b-2 transition-colors ${
                activeTab === 'details'
                  ? 'border-burgundy text-burgundy bg-white'
                  : 'border-transparent text-ink/60 hover:text-ink'
              }`}
            >
              Product Details
            </button>
            <button
              onClick={() => setActiveTab('care')}
              className={`py-4 px-6 border-b-2 transition-colors ${
                activeTab === 'care'
                  ? 'border-burgundy text-burgundy bg-white'
                  : 'border-transparent text-ink/60 hover:text-ink'
              }`}
            >
              Fabric & Care
            </button>
            <button
              onClick={() => setActiveTab('shipping')}
              className={`py-4 px-6 border-b-2 transition-colors ${
                activeTab === 'shipping'
                  ? 'border-burgundy text-burgundy bg-white'
                  : 'border-transparent text-ink/60 hover:text-ink'
              }`}
            >
              Shipping & Returns
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6 sm:p-8 text-xs sm:text-sm text-ink/80 leading-relaxed">
            {activeTab === 'details' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p>
                      <strong className="text-burgundy">Fabric:</strong>{' '}
                      {product.fabric || 'Pure Heritage Silk & Georgette'}
                    </p>
                    <p>
                      <strong className="text-burgundy">Work / Embroidery:</strong>{' '}
                      {product.embroidery || 'Artisanal Hand Needlework & Zari'}
                    </p>
                    <p>
                      <strong className="text-burgundy">SKU Code:</strong>{' '}
                      {product.sku}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p>
                      <strong className="text-burgundy">Category:</strong>{' '}
                      {product.category?.name}
                    </p>
                    {product.occasions && product.occasions.length > 0 && (
                      <p>
                        <strong className="text-burgundy">Occasion:</strong>{' '}
                        {product.occasions.map((o) => o.occasion.name).join(', ')}
                      </p>
                    )}
                  </div>
                </div>
                {product.description && (
                  <div className="pt-3 border-t border-rose-light/50">
                    <h4 className="font-semibold text-burgundy mb-1">Description</h4>
                    <p>{product.description}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'care' && (
              <div className="space-y-3">
                <h4 className="font-semibold text-burgundy">Preservation & Care</h4>
                <p>
                  {product.careInstructions ||
                    'Dry clean only. Store wrapped in a breathable muslin or cotton cloth away from moisture and direct sunlight. Iron gently on reverse at low temperature.'}
                </p>
                <ul className="list-disc pl-5 space-y-1 text-ink/70 text-xs pt-1">
                  <li>Do not spray perfumes or deodorants directly onto embroidery.</li>
                  <li>Hang on a padded hanger to preserve shoulder structure.</li>
                  <li>Professional dry cleaning recommended for metallic zari threads.</li>
                </ul>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="space-y-3">
                <h4 className="font-semibold text-burgundy">Pan-India Delivery</h4>
                <p>
                  All orders are insured and dispatched through premium courier partners
                  (BlueDart Air / Delhivery Express). Orders are typically dispatched within 48
                  hours following telephone confirmation.
                </p>
                <h4 className="font-semibold text-burgundy pt-2">Exchange Policy</h4>
                <p>
                  We accept size exchanges within 7 days of delivery for unworn items with tags
                  intact. Since each bridal piece is custom-inspected, please contact our
                  support team via WhatsApp for easy doorstep exchange assistance.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RELATED PRODUCTS ("You May Also Adore") */}
        {product.relatedProducts && product.relatedProducts.length > 0 && (
          <div className="mb-14">
            <div className="text-center mb-10">
              <h2 className="font-serif text-[clamp(26px,3.5vw,38px)] font-normal text-[#1a1816] tracking-[0.02em]">
                You May Also Adore
              </h2>
              <p className="font-serif italic text-xs sm:text-sm text-[#6f6a63] mt-1">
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
