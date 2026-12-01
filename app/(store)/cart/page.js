'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShoppingBag, ArrowRight, Trash2, Tag, CheckCircle2, Truck, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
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

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to your account to book your order.');
      router.push('/auth?redirect=/checkout');
      return;
    }
    router.push('/checkout');
  };

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  // Delivery estimation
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
  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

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
    } catch (err) {
      toast.error('Could not verify PIN code. Please try again.');
    } finally {
      setIsCheckingPincode(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 bg-offwhite">
        <div className="max-w-md w-full text-center bg-white p-8 sm:p-12 rounded-2xl border border-rose-light shadow-sm">
          <div className="w-20 h-20 rounded-full bg-blush/60 flex items-center justify-center mx-auto mb-6 text-burgundy">
            <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy mb-2">
            Your Shopping Bag is Empty
          </h1>
          <p className="text-ink/70 text-sm mb-8 leading-relaxed">
            Discover our exquisite edit of hand-embroidered lehengas, pure silk sarees, and designer festive couture.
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
        {/* Breadcrumb / Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-deep-rose/70 uppercase tracking-widest mb-2 font-medium">
            <Link href="/" className="hover:text-burgundy">Home</Link>
            <span>/</span>
            <span className="text-burgundy font-semibold">Shopping Bag</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">
              Your Shopping Bag
            </h1>
            <span className="text-sm text-deep-rose/80">
              {items.length} {items.length === 1 ? 'item' : 'items'} selected for reservation
            </span>
          </div>
        </div>

        {/* Free Shipping Notification Strip */}
        <div className="mb-8 p-4 rounded-xl bg-white border border-rose-light shadow-sm">
          <div className="flex items-center justify-between text-xs sm:text-sm font-medium mb-2">
            <span className="flex items-center gap-2 text-deep-rose">
              <Truck className="w-4 h-4 text-burgundy" />
              {isFreeShipping ? (
                <span className="text-burgundy font-semibold">
                  You have qualified for <strong className="text-burgundy">Free Pan-India Delivery!</strong>
                </span>
              ) : (
                <span>
                  Add <strong className="text-burgundy">{formatINR(neededForFreeShipping)}</strong> more to unlock Free Express Delivery
                </span>
              )}
            </span>
            <span className="text-xs text-deep-rose/70 font-semibold">{freeShippingProgress}%</span>
          </div>
          <div className="w-full bg-rose-light/50 h-2 rounded-full overflow-hidden">
            <div
              className="bg-burgundy h-full rounded-full transition-all duration-500"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items Column (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-2xl border border-rose-light shadow-sm divide-y divide-rose-light/50 overflow-hidden">
              {items.map((item) => (
                <div key={item.variantId} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start">
                  {/* Thumbnail */}
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative w-24 h-32 sm:w-28 sm:h-36 rounded-lg overflow-hidden bg-blush/30 flex-shrink-0 border border-rose-light/70 group"
                  >
                    <Image
                      src={item.image || '/logo/logo.png'}
                      alt={item.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          className="font-serif text-lg font-bold text-burgundy hover:text-deep-rose transition-colors line-clamp-2"
                        >
                          {item.title}
                        </Link>
                        <button
                          onClick={() => removeItem(item.variantId)}
                          className="text-deep-rose/60 hover:text-burgundy p-1 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Variant Specs */}
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-deep-rose/80">
                        {item.colorName && (
                          <span className="flex items-center gap-1.5 bg-blush/40 px-2.5 py-1 rounded-md border border-rose-light/60">
                            Color: <strong className="text-burgundy font-semibold">{item.colorName}</strong>
                          </span>
                        )}
                        {item.sizeName && (
                          <span className="bg-blush/40 px-2.5 py-1 rounded-md border border-rose-light/60">
                            Size: <strong className="text-burgundy font-semibold">{item.sizeName}</strong>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Price & Quantity Stepper */}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-rose-light/40">
                      <div className="flex items-center border border-rose-light rounded-lg overflow-hidden bg-blush/20">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-deep-rose hover:bg-rose-light/60 transition-colors font-bold text-sm"
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="w-10 text-center font-semibold text-xs text-burgundy">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-deep-rose hover:bg-rose-light/60 transition-colors font-bold text-sm"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-bold text-burgundy">
                          {formatINR(item.price * item.quantity)}
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-[11px] text-deep-rose/60">
                            {formatINR(item.price)} each
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Actions & Pincode checker */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-rose-light shadow-sm">
              <Link
                href="/collections"
                className="text-xs sm:text-sm font-semibold text-deep-rose hover:text-burgundy flex items-center gap-1 transition-colors"
              >
                ← Continue Shopping
              </Link>
              <button
                onClick={clearCart}
                className="text-xs text-deep-rose/70 hover:text-burgundy transition-colors underline"
              >
                Clear Shopping Bag
              </button>
            </div>

            {/* Delivery Pincode Checker */}
            <div className="p-6 rounded-2xl bg-white border border-rose-light shadow-sm">
              <h3 className="font-serif text-base font-bold text-burgundy mb-2 flex items-center gap-2">
                <Truck className="w-4 h-4 text-burgundy" />
                Check Delivery Serviceability
              </h3>
              <p className="text-xs text-ink/70 mb-4">
                Enter your 6-digit Indian PIN code to view delivery timeline and free shipping eligibility.
              </p>
              <form onSubmit={handleCheckPincode} className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 400001"
                  className="flex-1 px-4 py-2 text-xs sm:text-sm border border-rose-light rounded-lg bg-blush/20 focus:bg-white focus:border-burgundy focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isCheckingPincode || pincode.length !== 6}
                  className="px-4 py-2 bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/40 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  {isCheckingPincode ? 'Checking...' : 'Check'}
                </button>
              </form>
              {pincodeStatus && (
                <div className={`mt-3 p-3 rounded-lg text-xs flex items-center gap-2 ${
                  pincodeStatus.available ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}>
                  {pincodeStatus.available ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  )}
                  <span>
                    <strong>PIN {pincodeStatus.pincode}:</strong> {pincodeStatus.message || pincodeStatus.estimatedDays}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Summary Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl border border-rose-light shadow-sm p-6">
              <h2 className="font-serif text-xl font-bold text-burgundy pb-4 border-b border-rose-light">
                Order Summary
              </h2>

              {/* Coupon Form */}
              <div className="py-4 border-b border-rose-light">
                <label className="block text-xs font-semibold text-deep-rose mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-burgundy" /> Have a Boutique Coupon?
                </label>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-blush/40 border border-rose-gold/40">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-burgundy" />
                      <div>
                        <span className="text-xs font-bold text-burgundy tracking-wider uppercase">
                          {appliedCoupon.code}
                        </span>
                        <p className="text-[11px] text-green-700 font-medium">
                          Saved {formatINR(appliedCoupon.discountAmount)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-xs font-semibold text-burgundy hover:underline"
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
                      placeholder="e.g. WELCOME10"
                      className="flex-1 px-3 py-2 text-xs uppercase tracking-wider border border-rose-light rounded-lg bg-blush/20 focus:bg-white focus:border-burgundy focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isValidatingCoupon || !couponCode.trim()}
                      className="px-4 py-2 bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/40 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      {isValidatingCoupon ? 'Applying...' : 'Apply'}
                    </button>
                  </form>
                )}
              </div>

              {/* Cost Calculations */}
              <div className="py-4 space-y-3 text-xs sm:text-sm border-b border-rose-light">
                <div className="flex justify-between text-ink/80">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold text-ink">{formatINR(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-700 font-medium">
                    <span>Coupon Discount</span>
                    <span>- {formatINR(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-ink/80">
                  <span className="flex items-center gap-1">
                    Delivery Charges
                    {isFreeShipping && (
                      <span className="text-[10px] bg-green-100 text-green-800 px-1.5 py-0.5 rounded font-bold">
                        FREE
                      </span>
                    )}
                  </span>
                  <span className="font-semibold text-ink">
                    {isFreeShipping ? '₹0' : formatINR(shippingCharge)}
                  </span>
                </div>
              </div>

              {/* Total */}
              <div className="pt-4 pb-6">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-serif text-lg font-bold text-burgundy">Total Payable</span>
                  <span className="font-serif text-2xl font-bold text-burgundy">
                    {formatINR(grandTotal)}
                  </span>
                </div>
                <p className="text-[11px] text-deep-rose/70">
                  Inclusive of all taxes · Cash on Delivery & Boutique Confirmation
                </p>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleProceedToCheckout}
                className="atelier-btn w-full py-3.5"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Boutique Assurances */}
            <div className="bg-blush/30 rounded-2xl border border-rose-light p-5 space-y-3">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-burgundy flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-burgundy">100% Handcrafted Authenticity</h4>
                  <p className="text-[11px] text-ink/70">Inspected by boutique artisans before dispatch.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-burgundy flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-burgundy">No Online Payment Needed</h4>
                  <p className="text-[11px] text-ink/70">Pay upon delivery or bank transfer after phone confirmation.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-burgundy flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-burgundy">Custom Tailoring Consultation</h4>
                  <p className="text-[11px] text-ink/70">Our master tailor calls to confirm your measurements.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}