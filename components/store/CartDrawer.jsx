'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { X, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cartStore';
import { useCustomerStore } from '@/store/customerStore';
import { formatINR } from '@/lib/utils';
import { validateCoupon } from '@/services/order.service';
import { toast } from 'sonner';

export default function CartDrawer() {
  const router = useRouter();
  const isOpen = useCartStore((state) => state.isOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const isAuthenticated = useCustomerStore((state) => state.isAuthenticated);

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const subtotal = getSubtotal();
  const freeShippingThreshold = 25000;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const shippingCharge = isFreeShipping || items.length === 0 ? 0 : 250;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCharge);
  const neededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCart]);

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

  const handleCheckoutClick = () => {
    closeCart();
    if (!isAuthenticated) {
      toast.info('Please sign in to your account to book your order.');
      router.push('/auth?redirect=/checkout');
      return;
    }
    router.push('/checkout');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCart}
          className="fixed inset-0 bg-black/45 transition-opacity"
        />

        <motion.aside
          aria-label="Shopping bag"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
          className="relative w-full max-w-[430px] bg-[var(--surface)] h-full shadow-2xl flex flex-col z-10 p-6 sm:p-7 overflow-hidden border-l border-[var(--ink)]/25"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[var(--ink)]/70">
            <h3 className="font-serif text-3xl font-normal text-[var(--ink)] leading-none">
              Shopping bag
            </h3>
            <button
              type="button"
              onClick={closeCart}
              className="cap text-[var(--ink)] hover:text-[var(--gold)] transition-colors flex items-center gap-1"
              aria-label="Close shopping bag"
            >
              <span>Close</span>
              <X className="w-3.5 h-3.5 stroke-[1.5]" />
            </button>
          </div>

          {/* Shipping strip */}
          <div className="py-3 border-b border-[var(--line)] text-xs">
            {isFreeShipping ? (
              <p className="text-[var(--ink)] text-center cap text-[10px]">
                Complimentary Pan-India Delivery Unlocked
              </p>
            ) : (
              <div>
                <p className="text-[var(--mute)] text-center font-light">
                  Add <strong className="text-[var(--ink)] font-normal">{formatINR(neededForFreeShipping)}</strong> more for{' '}
                  <strong className="text-[var(--ink)] font-normal">Free Delivery</strong>
                </p>
                <div className="w-full h-[2px] bg-[var(--line)] mt-2 overflow-hidden">
                  <div
                    className="h-full bg-[var(--gold)] transition-all duration-300"
                    style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--line)]">
            {items.length > 0 ? (
              items.map((item) => {
                const variantLabel = [
                  item.size || item.sizeName ? `Size ${item.size || item.sizeName}` : null,
                  item.color || item.colorName || null,
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="grid grid-cols-[76px_1fr_auto] gap-4 py-5 items-start"
                  >
                    <div className="relative w-[76px] h-[92px] bg-[var(--bg2)] overflow-hidden shrink-0">
                      <Image
                        src={
                          item.image ||
                          'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80'
                        }
                        alt={item.name || item.title}
                        fill
                        unoptimized={(item.image || '').startsWith('/uploads')}
                        className="object-cover object-top"
                        sizes="76px"
                      />
                    </div>

                    <div>
                      <p className="text-sm text-[var(--ink)] font-normal leading-snug line-clamp-2">
                        {item.name || item.title}
                      </p>
                      {variantLabel && (
                        <span className="text-xs text-[var(--mute)] block mt-1 font-light">
                          {variantLabel}
                        </span>
                      )}

                      <div className="flex items-center gap-3 mt-3">
                        <div className="inline-flex items-center border border-[var(--ink)]/55 bg-[var(--surface)] h-7">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            className="w-7 h-full grid place-items-center text-[var(--ink)] hover:bg-[var(--bg2)] transition-colors"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-7 text-center text-xs text-[var(--ink)]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            className="w-7 h-full grid place-items-center text-[var(--ink)] hover:bg-[var(--bg2)] transition-colors"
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

                    <span className="text-sm font-normal text-[var(--ink)] whitespace-nowrap">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 text-[var(--mute)]">
                <ShoppingBag className="w-10 h-10 mb-3 stroke-[1.2px] text-[var(--gold)]" />
                <p className="font-serif text-xl text-[var(--ink)] mb-1">Your shopping bag is empty.</p>
                <p className="text-xs font-light max-w-xs mb-6">
                  Explore our luxury couture collection to add handwoven heirlooms.
                </p>
                <button type="button" onClick={closeCart} className="atelier-btn">
                  Continue Shopping
                </button>
              </div>
            )}
          </div>

          {/* Footer Summary */}
          {items.length > 0 && (
            <div className="pt-4 border-t border-[var(--ink)]/65 space-y-3.5">
              {appliedCoupon ? (
                <div className="flex items-center justify-between px-3 py-2 border border-[var(--ink)]/50 bg-[var(--bg2)] text-xs">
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
                <form onSubmit={handleApplyCoupon} className="grid grid-cols-[1fr_auto] gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="COUPON CODE"
                    className="px-3 py-2 text-xs uppercase tracking-wider border border-[var(--ink)]/55 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isValidatingCoupon || !couponCode.trim()}
                    className="px-4 py-2 border border-[var(--ink)]/70 hover:bg-[var(--btn)] hover:text-[var(--btnink)] disabled:opacity-45 cap text-[10px] text-[var(--ink)] transition-colors"
                  >
                    {isValidatingCoupon ? '...' : 'Apply'}
                  </button>
                </form>
              )}

              <div className="space-y-1.5 text-xs text-[var(--mute)]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-[var(--ink)]">{formatINR(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between">
                    <span>Coupon discount</span>
                    <span className="text-[var(--ink)]">−{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-[var(--ink)]">{isFreeShipping ? 'Free' : formatINR(shippingCharge)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[var(--ink)]/45">
                  <span className="text-xs font-medium text-[var(--ink)]">Total</span>
                  <strong className="text-sm font-medium text-[var(--ink)]">
                    {formatINR(grandTotal)}
                  </strong>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckoutClick}
                className="w-full py-3.5 bg-[var(--btn)] text-[var(--btnink)] border border-[var(--btn)] hover:bg-transparent hover:text-[var(--ink)] cap text-[10.5px] tracking-[0.22em] transition-colors"
              >
                Proceed to checkout
              </button>

              <Link
                href="/cart"
                onClick={closeCart}
                className="block text-center cap text-[10px] text-[var(--mute)] hover:text-[var(--ink)] underline underline-offset-4 pt-0.5 transition-colors"
              >
                View full shopping bag
              </Link>
            </div>
          )}
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}
