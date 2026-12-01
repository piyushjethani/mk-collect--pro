'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { X, ShoppingBag, Tag } from 'lucide-react';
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

  const isAuthenticated = useCustomerStore((state) => state.isAuthenticated);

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
        {/* Scrim matching .scrim */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCart}
          className="fixed inset-0 bg-black/45 transition-opacity"
        />

        {/* Aurelia Slide-Over Cart Drawer */}
        <motion.aside
          aria-label="Cart"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          className="relative w-full max-w-[420px] bg-[#fbf9f6] h-full shadow-2xl flex flex-col z-10 p-6 overflow-hidden border-l border-[#ddd5c9]"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#ddd5c9]">
            <h3 className="font-serif text-2xl font-normal text-[#1a1816]">
              Your cart
            </h3>
            <button
              onClick={closeCart}
              className="cap text-[#1a1816] hover:text-[#b08d4f] transition-colors flex items-center gap-1"
              aria-label="Close cart"
            >
              <span>Close</span>
              <X className="w-3.5 h-3.5 stroke-[1.5]" />
            </button>
          </div>

          {/* Free Shipping Progress Strip */}
          <div className="py-3 border-b border-[#ddd5c9] text-xs">
            {isFreeShipping ? (
              <p className="text-[#1a1816] text-center cap text-[10px]">
                Complimentary Pan-India Delivery Unlocked
              </p>
            ) : (
              <div>
                <p className="text-[#6f6a63] text-center font-light">
                  Add <strong className="text-[#1a1816] font-normal">{formatINR(neededForFreeShipping)}</strong> more for{' '}
                  <strong className="text-[#1a1816] font-normal">Free Delivery</strong>
                </p>
                <div className="w-full h-[2px] bg-[#ddd5c9] mt-2 overflow-hidden">
                  <div
                    className="h-full bg-[#b08d4f] transition-all duration-300"
                    style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Items List (.lines / .line) */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#ddd5c9]">
            {items.length > 0 ? (
              items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="grid grid-cols-[72px_1fr_auto] gap-3.5 py-4 items-start"
                >
                  {/* 3:4 Thumbnail */}
                  <div className="relative w-[72px] aspect-[3/4] rounded-[6px] overflow-hidden bg-[#f1ece4]">
                    <Image
                      src={
                        item.image ||
                        'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80'
                      }
                      alt={item.name}
                      fill
                      className="object-cover object-top"
                      sizes="72px"
                    />
                  </div>

                  {/* Metadata & Stepper */}
                  <div>
                    <p className="font-serif text-base text-[#1a1816] leading-snug line-clamp-1">
                      {item.name}
                    </p>
                    <span className="text-xs text-[#6f6a63] block mt-0.5 font-light">
                      {item.color} · Size {item.size} · {formatINR(item.price)}
                    </span>

                    <div className="inline-flex items-center border border-[#ddd5c9] mt-2.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="w-7 h-7 grid place-items-center text-[#1a1816] hover:bg-[#f1ece4] transition-colors"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-xs leading-7 text-[#1a1816]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="w-7 h-7 grid place-items-center text-[#1a1816] hover:bg-[#f1ece4] transition-colors"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="block mt-1.5 text-[10px] cap text-[#6f6a63] hover:text-[#1a1816] transition-colors"
                    >
                      Remove
                    </button>
                  </div>

                  {/* Line Total */}
                  <strong className="font-normal text-sm text-[#1a1816] whitespace-nowrap">
                    {formatINR(item.price * item.quantity)}
                  </strong>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 text-[#6f6a63]">
                <ShoppingBag className="w-10 h-10 mb-3 stroke-[1.2px] text-[#b08d4f]" />
                <p className="font-serif text-lg text-[#1a1816] mb-1">Your cart is empty.</p>
                <p className="text-xs font-light max-w-xs mb-6">
                  Explore our luxury couture collection to add handwoven heirlooms.
                </p>
                <button onClick={closeCart} className="atelier-btn">
                  Continue Shopping
                </button>
              </div>
            )}
          </div>

          {/* Footer Summary & Checkout CTA */}
          {items.length > 0 && (
            <div className="pt-4 border-t border-[#ddd5c9] space-y-3">
              {/* Coupon Form */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 bg-[#f1ece4] border border-[#ddd5c9] text-xs">
                  <div className="flex items-center gap-1.5 text-[#1a1816]">
                    <Tag className="w-3.5 h-3.5 text-[#b08d4f]" />
                    <span className="cap text-[10px]">{appliedCoupon.code}</span>
                    <span className="text-[#6f6a63]">(-{formatINR(appliedCoupon.discountAmount)})</span>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="cap text-[10px] text-[#6f6a63] hover:text-[#1a1816]"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex border-b border-[#1a1816]">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="COUPON CODE"
                    className="flex-1 bg-transparent py-2 text-xs uppercase tracking-wider text-[#1a1816] placeholder:text-[#6f6a63] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isValidatingCoupon}
                    className="cap text-[10px] text-[#1a1816] hover:text-[#b08d4f] disabled:opacity-50"
                  >
                    {isValidatingCoupon ? '...' : 'Apply'}
                  </button>
                </form>
              )}

              {/* Totals */}
              <div className="space-y-1.5 text-xs text-[#6f6a63] pt-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-[#1a1816]">{formatINR(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-[#b08d4f]">
                    <span>Discount</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span className="text-[#1a1816]">{isFreeShipping ? 'Complimentary' : formatINR(shippingCharge)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#ddd5c9]">
                  <span className="cap text-[#1a1816]">Estimated total</span>
                  <strong className="font-serif text-lg font-normal text-[#1a1816]">
                    {formatINR(grandTotal)}
                  </strong>
                </div>
              </div>

              <button onClick={handleCheckoutClick} className="atelier-btn w-full">
                Check out
              </button>

              <Link
                href="/cart"
                onClick={closeCart}
                className="block text-center cap text-[10px] text-[#6f6a63] hover:text-[#1a1816] pt-1 transition-colors"
              >
                View Detailed Shopping Bag
              </Link>
            </div>
          )}
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}
