'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { X, Trash2, ShoppingBag, ArrowRight, Sparkles, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cartStore';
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
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discountAmount }
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const subtotal = getSubtotal();
  const freeShippingThreshold = 25000;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const shippingCharge = isFreeShipping || items.length === 0 ? 0 : 250;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCharge);
  const neededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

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
    router.push('/checkout');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCart}
          className="fixed inset-0 bg-ink/60 backdrop-blur-sm"
        />

        {/* Drawer Panel */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-rose-light bg-blush/20">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-burgundy" />
              <h3 className="font-serif text-lg font-bold text-burgundy">Your Shopping Bag</h3>
              <span className="text-xs text-deep-rose/80 font-semibold">({items.length})</span>
            </div>
            <button
              onClick={closeCart}
              className="p-1.5 rounded-full hover:bg-rose-light text-deep-rose transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Strip */}
          <div className="bg-blush/40 px-4 py-2.5 border-b border-rose-light text-xs">
            {isFreeShipping ? (
              <p className="text-emerald-800 font-semibold flex items-center gap-1.5 justify-center">
                <Sparkles className="w-3.5 h-3.5 text-champagne" />
                <span>Congratulations! You unlocked Free Pan-India Delivery</span>
              </p>
            ) : (
              <div>
                <p className="text-deep-rose text-center font-medium">
                  Add <strong className="text-burgundy">{formatINR(neededForFreeShipping)}</strong> more for{' '}
                  <strong className="text-burgundy">Free Delivery</strong>
                </p>
                <div className="w-full h-1.5 bg-rose-light rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-burgundy rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {items.length > 0 ? (
              items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex gap-3.5 p-3 rounded-xl border border-rose-light/70 bg-offwhite/50"
                >
                  {/* Thumbnail */}
                  <div className="relative w-20 aspect-[3/4] rounded-lg overflow-hidden bg-blush/40 shrink-0 border border-rose-light">
                    <Image
                      src={item.image || 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80'}
                      alt={item.name}
                      fill
                      className="object-cover object-top"
                      sizes="80px"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-serif text-sm font-semibold text-ink line-clamp-1">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeItem(item.variantId)}
                          className="text-deep-rose/50 hover:text-rose-600 p-0.5"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-deep-rose/80 font-medium mt-0.5">
                        Color: {item.color} | Size: {item.size}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-rose-light/40">
                      {/* Stepper */}
                      <div className="flex items-center border border-rose-light rounded bg-white overflow-hidden text-xs">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="px-2 py-0.5 text-ink hover:bg-blush font-bold"
                        >
                          -
                        </button>
                        <span className="px-2.5 py-0.5 font-bold min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="px-2 py-0.5 text-ink hover:bg-blush font-bold"
                        >
                          +
                        </button>
                      </div>

                      {/* Price */}
                      <span className="font-serif text-sm font-bold text-burgundy">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-deep-rose">
                <ShoppingBag className="w-12 h-12 mb-3 stroke-[1.5px] opacity-40" />
                <h4 className="font-serif text-base font-bold text-burgundy mb-1">Your bag is empty</h4>
                <p className="text-xs text-ink/70 max-w-xs mb-6">
                  Explore our luxury couture collection to add handwoven heirlooms.
                </p>
                <button
                  onClick={closeCart}
                  className="px-6 py-2 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </div>

          {/* Footer Calculations & Actions */}
          {items.length > 0 && (
            <div className="p-4 border-t border-rose-light bg-white space-y-3">
              {/* Coupon Form */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Coupon: {appliedCoupon.code}</span>
                    <span className="text-[11px] font-normal">(-{formatINR(appliedCoupon.discountAmount)})</span>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="text-xs text-rose-600 hover:underline font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon Code (e.g. WELCOME10)"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-rose-light text-xs uppercase text-ink focus:border-burgundy focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isValidatingCoupon}
                    className="px-4 py-1.5 rounded-lg bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {isValidatingCoupon ? '...' : 'Apply'}
                  </button>
                </form>
              )}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-ink/80 pt-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Coupon Discount</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  <span>{isFreeShipping ? <strong className="text-emerald-700">Free</strong> : formatINR(shippingCharge)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-burgundy pt-2 border-t border-rose-light/50">
                  <span>Total Payable</span>
                  <span className="font-serif text-base">{formatINR(grandTotal)}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <button
                onClick={handleCheckoutClick}
                className="w-full py-3.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs sm:text-sm font-semibold tracking-wider transition-all duration-300 shadow-md shadow-burgundy/20 flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href="/cart"
                onClick={closeCart}
                className="block text-center text-xs text-burgundy font-semibold hover:underline pt-1"
              >
                View Detailed Shopping Bag →
              </Link>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
