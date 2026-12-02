'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useCustomerStore } from '@/store/customerStore';
import { formatINR } from '@/lib/utils';
import { validateCoupon } from '@/services/order.service';
import { checkDeliveryPincode } from '@/services/product.service';
import { toast } from 'sonner';

export default function CartPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const isAuthenticated = useCustomerStore((state) => state.isAuthenticated);

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [isCheckingPincode, setIsCheckingPincode] = useState(false);

  const subtotal = getSubtotal();
  const freeShippingThreshold = 25000;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const shippingCharge = isFreeShipping || items.length === 0 ? 0 : 250;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCharge);
  const neededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to your account to book your order.');
      router.push('/auth?redirect=/checkout');
      return;
    }
    router.push('/checkout');
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setIsValidatingCoupon(true);
    try {
      const data = await validateCoupon(couponCode.trim(), subtotal);
      setAppliedCoupon(data);
      toast.success(`Coupon ${data.code} applied! Saved ₹${data.discountAmount.toLocaleString('en-IN')}`);
      setCouponCode('');
    } catch (err) {
      toast.error(err.message || 'Invalid coupon code');
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    toast.info('Coupon removed');
  };

  const handleCheckPincode = async (e) => {
    e.preventDefault();
    if (!pincode || pincode.length !== 6) {
      toast.error('Please enter a valid 6-digit Indian PIN code');
      return;
    }

    setIsCheckingPincode(true);
    try {
      const res = await checkDeliveryPincode(pincode);
      const isOk = Boolean(res.serviceable ?? res.available);
      setPincodeStatus({ ...res, available: isOk });
      if (isOk) {
        toast.success(`Deliverable to ${pincode}! ${res.estimatedDays}`);
      } else {
        toast.warning(res.message);
      }
    } catch {
      toast.error('Could not verify PIN code. Please try again.');
    } finally {
      setIsCheckingPincode(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[72vh] flex items-center justify-center py-16 px-4 sm:px-8 bg-[var(--bg2)] transition-colors duration-300">
        <div className="max-w-md w-full text-center bg-[var(--surface)] border border-[var(--ink)]/70 p-8 sm:p-12">
          <span className="cap text-[10px] text-[var(--gold)] block mb-3">Muskan Collection</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[var(--ink)] mb-3">
            Shopping bag
          </h1>
          <p className="text-[var(--mute)] text-sm font-light mb-8 leading-relaxed">
            Your shopping bag is currently empty. Discover hand-embroidered lehengas, pure silk sarees, and bridal couture.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/new-arrivals" className="atelier-btn">
              Explore New Arrivals
            </Link>
            <Link
              href="/collections"
              className="px-6 py-3.5 border border-[var(--ink)]/70 text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] cap text-[11px] transition-colors"
            >
              Browse Collections
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg2)] min-h-screen py-10 sm:py-14 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-14">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
          <h1 className="font-serif text-[clamp(32px,4vw,44px)] font-normal text-[var(--ink)] leading-none">
            Shopping bag
          </h1>
          <div className="flex items-center gap-4 text-xs text-[var(--mute)]">
            <span>
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
            <span>·</span>
            <span>
              {isFreeShipping
                ? 'Complimentary Pan-India Delivery unlocked'
                : `Add ${formatINR(neededForFreeShipping)} more for free shipping`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Line Items */}
          <div className="lg:col-span-8">
            <div className="border-t border-[var(--ink)]/75 divide-y divide-[var(--ink)]/25">
              {items.map((item) => {
                const variantLabel = [
                  item.sizeName || item.size ? `Size ${item.sizeName || item.size}` : null,
                  item.colorName || item.color || null,
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <div
                    key={item.variantId}
                    className="py-6 grid grid-cols-[96px_1fr] sm:grid-cols-[116px_1fr_auto] gap-4 sm:gap-6 items-start"
                  >
                    {/* Sharp Rectangular Thumbnail */}
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative w-24 h-28 sm:w-[116px] sm:h-[136px] bg-[var(--line)] overflow-hidden shrink-0 block group"
                    >
                      <Image
                        src={item.image || '/logo/logo.png'}
                        alt={item.title || item.name}
                        fill
                        unoptimized={(item.image || '').startsWith('/uploads')}
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        sizes="120px"
                      />
                    </Link>

                    {/* Title, Variant Specs & Qty Controls */}
                    <div className="flex flex-col justify-between min-h-[112px] sm:min-h-[136px]">
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <Link
                            href={`/product/${item.slug}`}
                            className="text-sm sm:text-base font-normal text-[var(--ink)] hover:text-[var(--gold)] transition-colors line-clamp-2"
                          >
                            {item.title || item.name}
                          </Link>
                          <span className="sm:hidden text-sm font-normal text-[var(--ink)] whitespace-nowrap">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                        {variantLabel && (
                          <p className="text-xs text-[var(--mute)] font-light mt-1">
                            {variantLabel}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-4 mt-4">
                        <div className="inline-flex items-center border border-[var(--ink)]/60 bg-[var(--surface)] h-9">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            className="w-8 h-full flex items-center justify-center text-sm text-[var(--ink)] hover:bg-[var(--bg2)] transition-colors"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-xs text-[var(--ink)] select-none">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            className="w-8 h-full flex items-center justify-center text-sm text-[var(--ink)] hover:bg-[var(--bg2)] transition-colors"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          className="text-xs text-[var(--mute)] hover:text-[var(--ink)] underline underline-offset-4 transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Desktop Right Price */}
                    <div className="hidden sm:block text-right pt-0.5">
                      <span className="text-sm sm:text-base font-normal text-[var(--ink)] whitespace-nowrap">
                        {formatINR(item.price * item.quantity)}
                      </span>
                      {item.quantity > 1 && (
                        <p className="text-[11px] text-[var(--mute)] mt-1 font-light">
                          {formatINR(item.price)} each
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Utility Row & PIN Serviceability Checker */}
            <div className="pt-6 border-t border-[var(--ink)]/25 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  href="/collections"
                  className="text-xs text-[var(--ink)] hover:text-[var(--gold)] underline underline-offset-4 transition-colors"
                >
                  ← Continue shopping
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-[var(--mute)] hover:text-[var(--ink)] underline underline-offset-4 transition-colors"
                >
                  Clear shopping bag
                </button>
              </div>

              <div className="border border-[var(--ink)]/35 bg-[var(--surface)] p-5">
                <p className="text-xs text-[var(--ink)] font-normal mb-2">
                  Check Pan-India delivery by PIN code
                </p>
                <form onSubmit={handleCheckPincode} className="flex gap-2.5 max-w-sm">
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit PIN (e.g. 400001)"
                    className="flex-1 px-3.5 py-2.5 text-xs border border-[var(--ink)]/55 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isCheckingPincode || pincode.length !== 6}
                    className="px-5 py-2.5 border border-[var(--ink)]/70 hover:bg-[var(--btn)] hover:text-[var(--btnink)] disabled:opacity-45 cap text-[10px] text-[var(--ink)] transition-colors"
                  >
                    {isCheckingPincode ? 'Checking' : 'Check'}
                  </button>
                </form>

                {pincodeStatus && (
                  <div
                    className={`mt-3 text-xs flex items-center gap-2 ${
                      pincodeStatus.available ? 'text-[var(--ink)]' : 'text-red-700'
                    }`}
                  >
                    {pincodeStatus.available ? (
                      <CheckCircle2 className="w-4 h-4 text-[#25a35a] shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                    <span>
                      PIN {pincodeStatus.pincode}: {pincodeStatus.message || pincodeStatus.estimatedDays}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Sharp Bordered Order Summary Card */}
          <div className="lg:col-span-4">
            <div className="border border-[var(--ink)]/70 bg-[var(--surface)] p-6 sm:p-7 sticky top-24">
              {/* Coupon Code Row */}
              <div className="mb-5">
                <label className="block text-xs text-[var(--ink)] mb-2 font-normal">
                  Coupon code
                </label>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between px-3.5 py-2.5 border border-[var(--ink)]/55 bg-[var(--bg2)] text-xs">
                    <span className="uppercase tracking-wider text-[var(--ink)]">
                      {appliedCoupon.code} (−{formatINR(appliedCoupon.discountAmount)})
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-xs text-[var(--mute)] hover:text-[var(--ink)] underline underline-offset-4"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="grid grid-cols-[1fr_auto] gap-2.5">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="FIRST10"
                      className="w-full px-3.5 py-2.5 text-xs uppercase tracking-wider border border-[var(--ink)]/55 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isValidatingCoupon || !couponCode.trim()}
                      className="px-5 py-2.5 border border-[var(--ink)]/70 hover:bg-[var(--btn)] hover:text-[var(--btnink)] disabled:opacity-45 cap text-[10.5px] text-[var(--ink)] transition-colors"
                    >
                      {isValidatingCoupon ? '...' : 'Apply'}
                    </button>
                  </form>
                )}
              </div>

              {/* Breakdown Rows */}
              <div className="space-y-3 text-xs sm:text-sm pb-4 border-b border-[var(--ink)]/55">
                <div className="flex justify-between text-[var(--mute)]">
                  <span>Subtotal</span>
                  <span className="text-[var(--ink)]">{formatINR(subtotal)}</span>
                </div>

                <div className="flex justify-between text-[var(--mute)]">
                  <span>Coupon discount</span>
                  <span className="text-[var(--ink)]">
                    {discountAmount > 0 ? `−${formatINR(discountAmount)}` : '₹0'}
                  </span>
                </div>

                <div className="flex justify-between text-[var(--mute)]">
                  <span>Shipping</span>
                  <span className="text-[var(--ink)]">
                    {isFreeShipping ? 'Free' : formatINR(shippingCharge)}
                  </span>
                </div>
              </div>

              {/* Total */}
              <div className="pt-4 pb-5">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-medium text-[var(--ink)]">Total</span>
                  <span className="text-base sm:text-lg font-medium text-[var(--ink)]">
                    {formatINR(grandTotal)}
                  </span>
                </div>

                <p className="text-[11px] text-[var(--mute)] font-light mt-2.5">
                  {pincodeStatus?.available
                    ? `Delivery ${pincodeStatus.estimatedDays} to pincode ${pincodeStatus.pincode}`
                    : `Delivery in 3–5 business days across India`}
                </p>
              </div>

              {/* Sharp Dark Checkout Button */}
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full py-3.5 bg-[var(--btn)] text-[var(--btnink)] border border-[var(--btn)] hover:bg-transparent hover:text-[var(--ink)] cap text-[11px] tracking-[0.22em] transition-colors text-center"
              >
                Proceed to checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
