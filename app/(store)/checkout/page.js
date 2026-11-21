'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  ShieldCheck,
  ShoppingBag,
  Truck,
  PhoneCall,
  Sparkles,
  Tag,
  Loader2,
  Lock,
  ArrowRight,
  Info,
  CreditCard,
  Banknote,
  CheckCircle,
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatINR } from '@/lib/utils';
import {
  createOrder,
  validateCoupon,
  createRazorpayPaymentOrder,
  verifyRazorpayPayment,
} from '@/services/order.service';
import { toast } from 'sonner';

// Zod schema matching Indian ecommerce guest checkout
const checkoutSchema = z.object({
  customerName: z
    .string()
    .min(2, 'Please enter your full name (minimum 2 characters)'),
  customerPhone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number (e.g. 9890146340)'),
  customerEmail: z
    .string()
    .email('Please enter a valid email address')
    .optional()
    .or(z.literal('')),
  shippingAddress: z
    .string()
    .min(10, 'Please enter complete street address, house/flat number and landmark (min 10 characters)'),
  city: z
    .string()
    .min(2, 'Please enter your city / town'),
  state: z
    .string()
    .min(2, 'Please enter or select your state'),
  pincode: z
    .string()
    .regex(/^\d{6}$/, 'Please enter a valid 6-digit Indian PIN code'),
  notes: z
    .string()
    .max(500, 'Notes must be less than 500 characters')
    .optional(),
});

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi NCR', 'Jammu & Kashmir',
];

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const getSubtotal = useCartStore((state) => state.getSubtotal);

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('ONLINE'); // 'ONLINE' | 'COD'

  // Dynamic Razorpay script loader
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const subtotal = getSubtotal();
  const freeShippingThreshold = 25000;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const shippingCharge = isFreeShipping || items.length === 0 ? 0 : 250;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCharge);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      shippingAddress: '',
      city: '',
      state: 'Maharashtra',
      pincode: '',
      notes: '',
    },
  });

  const phoneValue = watch('customerPhone');

  // If cart is empty, redirect back to cart
  useEffect(() => {
    if (items.length === 0 && !isSubmitting) {
      router.push('/cart');
    }
  }, [items, router, isSubmitting]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setIsValidatingCoupon(true);
    try {
      const data = await validateCoupon(couponInput.trim(), subtotal, phoneValue);
      setAppliedCoupon(data);
      toast.success(`Coupon ${data.code} applied! Saved ₹${data.discountAmount.toLocaleString('en-IN')}`);
      setCouponInput('');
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

  const onSubmit = async (formData) => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload = {
        customerName: formData.customerName.trim(),
        customerPhone: formData.customerPhone.trim(),
        customerEmail: formData.customerEmail?.trim() || null,
        shippingAddress: formData.shippingAddress.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        notes: formData.notes?.trim() || null,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        paymentMethod,
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      };

      const result = await createOrder(orderPayload);

      // Handle Razorpay Online Payment Flow
      if (paymentMethod === 'ONLINE') {
        const isLoaded = await loadRazorpayScript();
        if (!isLoaded) {
          toast.error(
            'Unable to connect to Razorpay payment gateway. Please check your internet connection or choose Cash on Delivery.'
          );
          setIsSubmitting(false);
          return;
        }

        // Retrieve or generate Razorpay order info
        let rzpData = result.razorpay;
        if (!rzpData?.orderId) {
          try {
            const fetched = await createRazorpayPaymentOrder(result.orderNumber);
            rzpData = {
              orderId: fetched.razorpayOrderId,
              amount: fetched.amount,
              currency: fetched.currency,
              keyId: fetched.keyId,
            };
          } catch (createErr) {
            console.error('[Razorpay Order Fallback Error]', createErr);
          }
        }

        const keyId =
          rzpData?.keyId ||
          process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
          'rzp_test_SdJwqPowTwbC86';

        const razorpayOptions = {
          key: keyId,
          amount: rzpData?.amount || Math.round(Number(result.total) * 100),
          currency: rzpData?.currency || 'INR',
          name: 'Muskan Collection',
          description: `Order #${result.orderNumber} - Luxury Ethnic Wear`,
          image: '/logo/logo.png',
          order_id: rzpData?.orderId,
          prefill: {
            name: formData.customerName.trim(),
            contact: formData.customerPhone.trim(),
            email: formData.customerEmail?.trim() || '',
          },
          theme: {
            color: '#800020',
          },
          modal: {
            ondismiss: function () {
              toast.info(
                'Payment window closed. Your order is reserved; you can complete payment later or pay via COD.'
              );
              clearCart();
              router.push(`/order-success/${result.orderNumber}?payment=pending`);
            },
          },
          handler: async function (response) {
            try {
              toast.loading('Verifying payment securely with bank...', { id: 'rzp-verify' });
              await verifyRazorpayPayment({
                orderNumber: result.orderNumber,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              toast.success('Payment verified successfully!', { id: 'rzp-verify' });
              clearCart();
              router.push(
                `/order-success/${result.orderNumber}?payment=online&paymentId=${encodeURIComponent(
                  response.razorpay_payment_id
                )}`
              );
            } catch (verifyErr) {
              console.error('[Verification Error]', verifyErr);
              toast.error(
                verifyErr.message || 'Payment verification failed. Please contact boutique support.',
                { id: 'rzp-verify' }
              );
              clearCart();
              router.push(`/order-success/${result.orderNumber}?payment=failed`);
            }
          },
        };

        const rzp = new window.Razorpay(razorpayOptions);
        rzp.on('payment.failed', function (failure) {
          toast.error(failure.error?.description || 'Payment was declined or cancelled.');
        });
        rzp.open();
        setIsSubmitting(false);
        return;
      }

      // Cash on Delivery Flow
      toast.success(`Order #${result.orderNumber} placed successfully!`);
      clearCart();
      router.push(`/order-success/${result.orderNumber}?payment=cod`);
    } catch (err) {
      console.error('[Checkout Error]', err);
      toast.error(err.message || 'Failed to place order. Please review your details and try again.');
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-offwhite py-12">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-burgundy animate-spin mx-auto mb-4" />
          <p className="text-deep-rose text-sm font-medium">Redirecting to your shopping bag...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-offwhite min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-deep-rose/70 uppercase tracking-widest mb-6 font-medium">
          <Link href="/" className="hover:text-burgundy">Home</Link>
          <span>/</span>
          <Link href="/cart" className="hover:text-burgundy">Shopping Bag</Link>
          <span>/</span>
          <span className="text-burgundy font-semibold">Checkout</span>
        </div>

        {/* Heading */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">
            Express Guest Checkout
          </h1>
          <p className="text-sm text-ink/70 mt-1">
            No login required. Place your order and our boutique stylists will confirm your size and dispatch.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Checkout Form (7 cols) */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Payment Mode Notice Banner */}
              <div className="bg-blush/40 border-l-4 border-burgundy p-4 rounded-r-xl transition-all">
                <div className="flex items-start gap-3">
                  {paymentMethod === 'ONLINE' ? (
                    <>
                      <ShieldCheck className="w-5 h-5 text-burgundy flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-serif text-sm font-bold text-burgundy">
                          Razorpay 100% Secure Instant Checkout
                        </h3>
                        <p className="text-xs text-ink/70 mt-0.5 leading-relaxed">
                          Pay securely with UPI (Google Pay, PhonePe, Paytm), Debit/Credit Cards, or NetBanking. Priority boutique dispatch for online orders.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <PhoneCall className="w-5 h-5 text-burgundy flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-serif text-sm font-bold text-burgundy">
                          Cash on Delivery / Boutique Phone Confirmation
                        </h3>
                        <p className="text-xs text-ink/70 mt-0.5 leading-relaxed">
                          Zero upfront payment required. Founder Piyush Jethani&apos;s boutique concierge will contact you via phone/WhatsApp to confirm measurements and confirm dispatch.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-white p-6 rounded-2xl border border-rose-light shadow-sm space-y-4">
                <h2 className="font-serif text-lg font-bold text-burgundy flex items-center gap-2 border-b border-rose-light/50 pb-3">
                  <span className="w-6 h-6 rounded-full bg-burgundy text-white text-xs flex items-center justify-center font-sans font-semibold">
                    1
                  </span>
                  Customer & Contact Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-deep-rose mb-1">
                      Full Name <span className="text-burgundy">*</span>
                    </label>
                    <input
                      type="text"
                      {...register('customerName')}
                      placeholder="e.g. Ananya Sharma"
                      className={`w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border bg-blush/10 focus:bg-white focus:outline-none transition-colors ${
                        errors.customerName ? 'border-red-400 focus:border-red-500' : 'border-rose-light focus:border-burgundy'
                      }`}
                    />
                    {errors.customerName && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.customerName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-deep-rose mb-1">
                      Mobile Number (WhatsApp) <span className="text-burgundy">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-deep-rose/70">
                        +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        {...register('customerPhone')}
                        placeholder="9890146340"
                        className={`w-full pl-12 pr-3.5 py-2.5 text-xs sm:text-sm rounded-lg border bg-blush/10 focus:bg-white focus:outline-none transition-colors ${
                          errors.customerPhone ? 'border-red-400 focus:border-red-500' : 'border-rose-light focus:border-burgundy'
                        }`}
                      />
                    </div>
                    {errors.customerPhone && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.customerPhone.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-deep-rose mb-1">
                    Email Address <span className="text-deep-rose/60 font-normal">(Optional, for digital receipt)</span>
                  </label>
                  <input
                    type="email"
                    {...register('customerEmail')}
                    placeholder="ananya@example.com"
                    className={`w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border bg-blush/10 focus:bg-white focus:outline-none transition-colors ${
                      errors.customerEmail ? 'border-red-400 focus:border-red-500' : 'border-rose-light focus:border-burgundy'
                    }`}
                  />
                  {errors.customerEmail && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.customerEmail.message}</p>
                  )}
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white p-6 rounded-2xl border border-rose-light shadow-sm space-y-4">
                <h2 className="font-serif text-lg font-bold text-burgundy flex items-center gap-2 border-b border-rose-light/50 pb-3">
                  <span className="w-6 h-6 rounded-full bg-burgundy text-white text-xs flex items-center justify-center font-sans font-semibold">
                    2
                  </span>
                  Shipping & Delivery Address
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-deep-rose mb-1">
                    Flat / House No., Street, Colony, Landmark <span className="text-burgundy">*</span>
                  </label>
                  <textarea
                    rows={3}
                    {...register('shippingAddress')}
                    placeholder="e.g. Flat 402, Royal Palms, Linking Road, Near Bandra Station"
                    className={`w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border bg-blush/10 focus:bg-white focus:outline-none transition-colors resize-none ${
                      errors.shippingAddress ? 'border-red-400 focus:border-red-500' : 'border-rose-light focus:border-burgundy'
                    }`}
                  />
                  {errors.shippingAddress && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.shippingAddress.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-deep-rose mb-1">
                      City <span className="text-burgundy">*</span>
                    </label>
                    <input
                      type="text"
                      {...register('city')}
                      placeholder="e.g. Mumbai"
                      className={`w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border bg-blush/10 focus:bg-white focus:outline-none transition-colors ${
                        errors.city ? 'border-red-400 focus:border-red-500' : 'border-rose-light focus:border-burgundy'
                      }`}
                    />
                    {errors.city && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.city.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-deep-rose mb-1">
                      State <span className="text-burgundy">*</span>
                    </label>
                    <select
                      {...register('state')}
                      className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-lg border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                    >
                      {INDIAN_STATES.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-deep-rose mb-1">
                      PIN Code <span className="text-burgundy">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      {...register('pincode')}
                      placeholder="e.g. 400050"
                      className={`w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border bg-blush/10 focus:bg-white focus:outline-none transition-colors ${
                        errors.pincode ? 'border-red-400 focus:border-red-500' : 'border-rose-light focus:border-burgundy'
                      }`}
                    />
                    {errors.pincode && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.pincode.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-deep-rose mb-1">
                    Special Tailoring or Delivery Instructions <span className="text-deep-rose/60 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    {...register('notes')}
                    placeholder="e.g. Custom blouse sleeve length 12 inches, please call after 2 PM"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                  />
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="bg-white p-6 rounded-2xl border border-rose-light shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-rose-light/50 pb-3">
                  <h2 className="font-serif text-lg font-bold text-burgundy flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-burgundy text-white text-xs flex items-center justify-center font-sans font-semibold">
                      3
                    </span>
                    Payment Method
                  </h2>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5" /> 100% Encrypted
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Option 1: Razorpay Online */}
                  <div
                    onClick={() => setPaymentMethod('ONLINE')}
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      paymentMethod === 'ONLINE'
                        ? 'border-burgundy bg-blush/25 ring-1 ring-burgundy/20 shadow-xs'
                        : 'border-rose-light/70 bg-white hover:border-burgundy/40'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <input
                        type="radio"
                        id="payment-online"
                        name="paymentMethod"
                        value="ONLINE"
                        checked={paymentMethod === 'ONLINE'}
                        onChange={() => setPaymentMethod('ONLINE')}
                        className="mt-1 h-4 w-4 text-burgundy focus:ring-burgundy accent-burgundy cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <label htmlFor="payment-online" className="font-serif text-sm font-bold text-burgundy flex items-center gap-2 cursor-pointer">
                            <CreditCard className="w-4 h-4 text-burgundy" />
                            Pay Online via Razorpay
                          </label>
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-burgundy text-white">
                            Recommended
                          </span>
                        </div>
                        <p className="text-xs text-ink/75 mt-1 leading-relaxed">
                          Instant checkout with UPI (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards, NetBanking, and Wallets.
                        </p>

                        {/* Supported Payment Badges */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2 border-t border-rose-light/40 text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-white border border-rose-light text-burgundy font-semibold text-[10px] shadow-2xs">
                            UPI
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white border border-rose-light text-burgundy font-semibold text-[10px] shadow-2xs">
                            Google Pay
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white border border-rose-light text-burgundy font-semibold text-[10px] shadow-2xs">
                            PhonePe
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white border border-rose-light text-burgundy font-semibold text-[10px] shadow-2xs">
                            Paytm
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white border border-rose-light text-burgundy font-semibold text-[10px] shadow-2xs">
                            Visa / Mastercard / RuPay
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white border border-rose-light text-burgundy font-semibold text-[10px] shadow-2xs">
                            NetBanking
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Option 2: Cash on Delivery */}
                  <div
                    onClick={() => setPaymentMethod('COD')}
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      paymentMethod === 'COD'
                        ? 'border-burgundy bg-blush/25 ring-1 ring-burgundy/20 shadow-xs'
                        : 'border-rose-light/70 bg-white hover:border-burgundy/40'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <input
                        type="radio"
                        id="payment-cod"
                        name="paymentMethod"
                        value="COD"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                        className="mt-1 h-4 w-4 text-burgundy focus:ring-burgundy accent-burgundy cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="payment-cod" className="font-serif text-sm font-bold text-burgundy flex items-center gap-2 cursor-pointer">
                            <Banknote className="w-4 h-4 text-burgundy" />
                            Cash on Delivery (COD)
                          </label>
                          <span className="text-[10px] font-semibold text-deep-rose/80 px-2 py-0.5 rounded bg-blush/60">
                            Zero Upfront Payment
                          </span>
                        </div>
                        <p className="text-xs text-ink/75 mt-1 leading-relaxed">
                          Pay with cash or UPI directly to the delivery executive upon receiving your order parcel.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button (Desktop & Tablet) */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-full bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/60 text-white font-semibold text-base transition-all shadow-md hover:shadow-lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {paymentMethod === 'ONLINE' ? 'Connecting to Razorpay...' : 'Placing Your Order...'}
                  </>
                ) : paymentMethod === 'ONLINE' ? (
                  <>
                    <Lock className="w-4 h-4" />
                    Pay {formatINR(grandTotal)} via Razorpay
                    <ArrowRight className="w-5 h-5 ml-1" />
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Confirm Cash on Delivery ({formatINR(grandTotal)})
                    <ArrowRight className="w-5 h-5 ml-1" />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-deep-rose/80 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-burgundy" />
                Your details are secure. We respect your privacy and never spam.
              </p>
            </form>
          </div>

          {/* Order Summary Sidebar (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-rose-light shadow-sm p-6 sticky top-28">
              <div className="flex items-center justify-between pb-4 border-b border-rose-light">
                <h2 className="font-serif text-lg font-bold text-burgundy flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-burgundy" />
                  Order Summary ({items.length})
                </h2>
                <Link href="/cart" className="text-xs text-burgundy font-semibold hover:underline">
                  Edit Bag
                </Link>
              </div>

              {/* Items Preview */}
              <div className="py-4 space-y-3 max-h-60 overflow-y-auto divide-y divide-rose-light/40 pr-1">
                {items.map((item) => (
                  <div key={item.variantId} className="pt-3 first:pt-0 flex gap-3 items-center">
                    <div className="relative w-14 h-18 rounded-md overflow-hidden bg-blush/30 flex-shrink-0 border border-rose-light">
                      <Image
                        src={item.image || '/logo/logo.png'}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-burgundy line-clamp-1">{item.title}</h4>
                      <p className="text-[11px] text-deep-rose/70">
                        Size: <strong>{item.sizeName}</strong> {item.colorName ? `· ${item.colorName}` : ''}
                      </p>
                      <p className="text-[11px] text-ink/70">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-burgundy">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Field */}
              <div className="py-4 border-t border-b border-rose-light">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-blush/40 border border-rose-gold/40">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-burgundy" />
                      <div>
                        <span className="text-xs font-bold text-burgundy uppercase">{appliedCoupon.code}</span>
                        <p className="text-[10px] text-green-700">Saved {formatINR(appliedCoupon.discountAmount)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-xs font-semibold text-burgundy hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon Code"
                      className="flex-1 px-3 py-2 text-xs uppercase tracking-wider border border-rose-light rounded-lg bg-blush/20 focus:bg-white focus:border-burgundy focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={isValidatingCoupon || !couponInput.trim()}
                      className="px-4 py-2 bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/40 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      {isValidatingCoupon ? '...' : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              {/* Calculations */}
              <div className="py-4 space-y-2.5 text-xs border-b border-rose-light">
                <div className="flex justify-between text-ink/80">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold">{formatINR(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-700 font-medium">
                    <span>Coupon Discount</span>
                    <span>- {formatINR(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-ink/80">
                  <span className="flex items-center gap-1">
                    Pan-India Delivery
                    {isFreeShipping && (
                      <span className="text-[10px] bg-green-100 text-green-800 px-1.5 py-0.5 rounded font-bold">
                        FREE
                      </span>
                    )}
                  </span>
                  <span className="font-semibold">
                    {isFreeShipping ? '₹0' : formatINR(shippingCharge)}
                  </span>
                </div>
              </div>

              {/* Total */}
              <div className="pt-4">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-serif text-base font-bold text-burgundy">Total Amount</span>
                  <span className="font-serif text-2xl font-bold text-burgundy">
                    {formatINR(grandTotal)}
                  </span>
                </div>
                <p className="text-[11px] text-deep-rose/70">
                  {paymentMethod === 'ONLINE'
                    ? 'Payable securely online via Razorpay'
                    : 'Payable on Delivery / Post phone confirmation'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}