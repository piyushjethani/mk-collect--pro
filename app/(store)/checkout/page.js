'use client';

import { useState, useEffect, useCallback } from 'react';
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
  Loader2,
  Lock,
  ArrowRight,
  CreditCard,
  Banknote,
  CheckCircle2,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useCustomerStore } from '@/store/customerStore';
import { formatINR } from '@/lib/utils';
import {
  createOrder,
  validateCoupon,
  createRazorpayPaymentOrder,
  verifyRazorpayPayment,
} from '@/services/order.service';
import { checkDeliveryPincode } from '@/services/product.service';
import { toast } from 'sonner';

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
  'North East', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi NCR', 'Jammu & Kashmir',
];

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const getSubtotal = useCartStore((state) => state.getSubtotal);

  const customer = useCustomerStore((state) => state.customer);
  const isAuthenticated = useCustomerStore((state) => state.isAuthenticated);
  const initialized = useCustomerStore((state) => state.initialized);
  const hydrateSession = useCustomerStore((state) => state.hydrateSession);

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('ONLINE');

  // Delivery PIN serviceability & rate calculator state
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [deliveryInfo, setDeliveryInfo] = useState(null);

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
  const freeShippingThreshold = deliveryInfo?.freeShippingThreshold || 25000;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const computedRate = deliveryInfo?.serviceable
    ? deliveryInfo.shippingCharge
    : isFreeShipping || items.length === 0
    ? 0
    : 250;
  const shippingCharge = isFreeShipping || items.length === 0 ? 0 : computedRate;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCharge);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    getValues,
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
  const pincodeValue = watch('pincode');

  const runPincodeCheck = useCallback(
    async (pin, silent = false) => {
      const cleanPin = String(pin || '').trim();
      if (!/^\d{6}$/.test(cleanPin)) {
        if (!silent) toast.error('Please enter a valid 6-digit Indian PIN code.');
        return;
      }

      setCheckingPincode(true);
      try {
        const res = await checkDeliveryPincode(cleanPin, {
          subtotal,
          paymentMethod,
        });
        setDeliveryInfo(res);

        if (res?.serviceable) {
          // Auto-fill City & State if detected and current city is blank
          if (res.city && !getValues('city')?.trim()) {
            setValue('city', res.city, { shouldValidate: true });
          }
          if (res.state && INDIAN_STATES.includes(res.state)) {
            setValue('state', res.state, { shouldValidate: true });
          }
          if (!res.codAvailable && paymentMethod === 'COD') {
            setPaymentMethod('ONLINE');
            toast.info('COD is unavailable for this PIN code. Switched to Online Payment.');
          }
          if (!silent) {
            toast.success(`Delivery available to ${cleanPin} (${res.estimatedDays})`);
          }
        } else {
          if (!silent) {
            toast.error(res?.message || `Delivery not available to PIN ${cleanPin}`);
          }
        }
      } catch (err) {
        if (!silent) toast.error(err.message || 'Could not verify PIN code serviceability.');
      } finally {
        setCheckingPincode(false);
      }
    },
    [subtotal, paymentMethod, getValues, setValue]
  );

  // Auto-check serviceability & recalculate rate whenever 6-digit PIN, subtotal, or payment mode changes
  useEffect(() => {
    if (/^\d{6}$/.test(String(pincodeValue || '').trim())) {
      const timer = setTimeout(() => {
        runPincodeCheck(pincodeValue, true);
      }, 350);
      return () => clearTimeout(timer);
    } else {
      setDeliveryInfo(null);
    }
  }, [pincodeValue, subtotal, paymentMethod, runPincodeCheck]);

  // Require customer login before booking an order on Checkout
  useEffect(() => {
    if (!initialized) {
      hydrateSession();
    } else if (!isAuthenticated) {
      toast.info('Please sign in to your account to book your order.');
      router.replace('/auth?redirect=/checkout');
    }
  }, [initialized, isAuthenticated, hydrateSession, router]);

  // Pre-fill customer profile & saved delivery address when signed in
  useEffect(() => {
    if (!customer) return;
    if (customer.name && !getValues('customerName')) setValue('customerName', customer.name);
    if (customer.phone && !getValues('customerPhone')) setValue('customerPhone', customer.phone);
    if (customer.email && !getValues('customerEmail')) setValue('customerEmail', customer.email);
    if (customer.address && !getValues('shippingAddress')) setValue('shippingAddress', customer.address);
    if (customer.city && !getValues('city')) setValue('city', customer.city);
    if (customer.state && INDIAN_STATES.includes(customer.state)) setValue('state', customer.state);
    if (customer.pincode && !getValues('pincode')) setValue('pincode', customer.pincode);
  }, [customer, getValues, setValue]);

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

    if (deliveryInfo && deliveryInfo.serviceable === false) {
      toast.error(deliveryInfo.message || 'Please enter a serviceable Indian PIN code.');
      return;
    }

    if (paymentMethod === 'COD' && deliveryInfo && deliveryInfo.codAvailable === false) {
      toast.error('Cash on Delivery is unavailable for this PIN code. Please choose Online Payment.');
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

        const cleanPhone = formData.customerPhone.trim();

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
            contact: cleanPhone,
            email: formData.customerEmail?.trim() || '',
          },
          theme: {
            color: '#1a1816',
          },
          modal: {
            ondismiss: function () {
              toast.info(
                'Payment window closed. Your order is reserved; you can complete payment later or track status.'
              );
              clearCart();
              router.push(
                `/order-success/${result.orderNumber}?payment=pending&phone=${encodeURIComponent(cleanPhone)}`
              );
            },
          },
          handler: async function (response) {
            try {
              toast.loading('Verifying payment & booking courier shipment...', { id: 'rzp-verify' });
              const verified = await verifyRazorpayPayment({
                orderNumber: result.orderNumber,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              toast.success('Payment verified & shipment booked!', { id: 'rzp-verify' });
              clearCart();
              const awbQuery = verified?.awbCode ? `&awb=${encodeURIComponent(verified.awbCode)}` : '';
              const courierQuery = verified?.courier ? `&courier=${encodeURIComponent(verified.courier)}` : '';
              router.push(
                `/order-success/${result.orderNumber}?payment=online&paymentId=${encodeURIComponent(
                  response.razorpay_payment_id
                )}&phone=${encodeURIComponent(cleanPhone)}${awbQuery}${courierQuery}`
              );
            } catch (verifyErr) {
              console.error('[Verification Error]', verifyErr);
              toast.error(
                verifyErr.message || 'Payment verification failed. Please contact boutique support.',
                { id: 'rzp-verify' }
              );
              clearCart();
              router.push(
                `/order-success/${result.orderNumber}?payment=failed&phone=${encodeURIComponent(cleanPhone)}`
              );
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

      // Cash on Delivery Flow (shipment already auto-booked on createOrder)
      toast.success(`Order #${result.orderNumber} confirmed & shipment booked!`);
      clearCart();
      const awbQuery = result?.awbCode ? `&awb=${encodeURIComponent(result.awbCode)}` : '';
      const courierQuery = result?.courier ? `&courier=${encodeURIComponent(result.courier)}` : '';
      router.push(
        `/order-success/${result.orderNumber}?payment=cod&phone=${encodeURIComponent(
          formData.customerPhone.trim()
        )}${awbQuery}${courierQuery}`
      );
    } catch (err) {
      console.error('[Checkout Error]', err);
      toast.error(err.message || 'Failed to place order. Please review your details and try again.');
      setIsSubmitting(false);
    }
  };

  if (!initialized || !isAuthenticated || items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#fbf9f6] py-12">
        <div className="text-center">
          <Loader2 className="w-7 h-7 text-[#1a1816] animate-spin mx-auto mb-4" />
          <p className="text-[#6f6a63] text-xs cap">
            {!initialized
              ? 'Verifying account session...'
              : !isAuthenticated
              ? 'Redirecting to sign in...'
              : 'Redirecting to your shopping bag...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fbf9f6] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-14">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 cap text-[10px] text-[#6f6a63] mb-6">
          <Link href="/" className="hover:text-[#1a1816] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/cart" className="hover:text-[#1a1816] transition-colors">Shopping Bag</Link>
          <span>/</span>
          <span className="text-[#1a1816]">Checkout</span>
        </div>

        {/* Heading */}
        <div className="mb-8">
          <h1 className="font-serif text-[clamp(28px,4vw,42px)] font-normal text-[#1a1816] tracking-[0.02em]">
            Express Guest Checkout
          </h1>
          <p className="text-sm text-[#6f6a63] font-light mt-1">
            Pan-India insured courier delivery with instant PIN code verification and live shipment tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Checkout Form (7 cols) */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Payment Mode Notice Banner */}
              <div className="bg-[#f1ece4]/70 border-l-2 border-[#b08d4f] p-4">
                <div className="flex items-start gap-3">
                  {paymentMethod === 'ONLINE' ? (
                    <>
                      <ShieldCheck className="w-5 h-5 text-[#1a1816] stroke-[1.4] flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-serif text-base font-normal text-[#1a1816]">
                          Razorpay Secure Checkout · Instant Shipment Booking
                        </h3>
                        <p className="text-xs text-[#6f6a63] mt-0.5 font-light leading-relaxed">
                          Pay with UPI (Google Pay, PhonePe, Paytm), Cards, or NetBanking. Your courier AWB tracking number is generated automatically upon confirmation.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <PhoneCall className="w-5 h-5 text-[#1a1816] stroke-[1.4] flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-serif text-base font-normal text-[#1a1816]">
                          Cash on Delivery (COD) · Automated Courier Dispatch
                        </h3>
                        <p className="text-xs text-[#6f6a63] mt-0.5 font-light leading-relaxed">
                          Zero upfront payment required. Pay at doorstep while enjoying live AWB courier tracking and boutique confirmation.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* 1. Customer & Contact Details */}
              <div className="bg-white p-6 border border-[#ddd5c9] space-y-4">
                <h2 className="font-serif text-xl font-normal text-[#1a1816] flex items-center gap-2.5 border-b border-[#ddd5c9] pb-3">
                  <span className="w-6 h-6 bg-[#1a1816] text-[#fbf9f6] text-[11px] flex items-center justify-center font-sans">
                    1
                  </span>
                  Customer &amp; Contact Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                      Full Name <span className="text-[#b08d4f]">*</span>
                    </label>
                    <input
                      type="text"
                      {...register('customerName')}
                      placeholder="e.g. Ananya Sharma"
                      className={`w-full px-3.5 py-2.5 text-sm border bg-[#fbf9f6] focus:bg-white focus:outline-none transition-colors ${
                        errors.customerName ? 'border-red-400' : 'border-[#ddd5c9] focus:border-[#1a1816]'
                      }`}
                    />
                    {errors.customerName && (
                      <p className="text-[11px] text-red-600 mt-1">{errors.customerName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                      Mobile Number (WhatsApp) <span className="text-[#b08d4f]">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#6f6a63]">
                        +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        {...register('customerPhone')}
                        placeholder="9890146340"
                        className={`w-full pl-11 pr-3.5 py-2.5 text-sm border bg-[#fbf9f6] focus:bg-white focus:outline-none transition-colors ${
                          errors.customerPhone ? 'border-red-400' : 'border-[#ddd5c9] focus:border-[#1a1816]'
                        }`}
                      />
                    </div>
                    {errors.customerPhone && (
                      <p className="text-[11px] text-red-600 mt-1">{errors.customerPhone.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                    Email Address <span className="text-[#6f6a63] font-light normal-case tracking-normal">(Optional, for digital receipt &amp; tracking updates)</span>
                  </label>
                  <input
                    type="email"
                    {...register('customerEmail')}
                    placeholder="ananya@example.com"
                    className={`w-full px-3.5 py-2.5 text-sm border bg-[#fbf9f6] focus:bg-white focus:outline-none transition-colors ${
                      errors.customerEmail ? 'border-red-400' : 'border-[#ddd5c9] focus:border-[#1a1816]'
                    }`}
                  />
                  {errors.customerEmail && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.customerEmail.message}</p>
                  )}
                </div>
              </div>

              {/* 2. Indian Delivery Address + Live PIN Serviceability Checker */}
              <div className="bg-white p-6 border border-[#ddd5c9] space-y-4">
                <div className="flex items-center justify-between border-b border-[#ddd5c9] pb-3">
                  <h2 className="font-serif text-xl font-normal text-[#1a1816] flex items-center gap-2.5">
                    <span className="w-6 h-6 bg-[#1a1816] text-[#fbf9f6] text-[11px] flex items-center justify-center font-sans">
                      2
                    </span>
                    Indian Delivery Address &amp; PIN Check
                  </h2>
                  <span className="cap text-[9px] text-[#b08d4f] hidden sm:inline">
                    Pan-India Courier Check
                  </span>
                </div>

                {/* Highlighted PIN Code Checker Row */}
                <div className="p-4 bg-[#f1ece4]/50 border border-[#ddd5c9] space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                    <div className="flex-1">
                      <label className="block cap text-[10px] text-[#1a1816] mb-1.5">
                        Delivery PIN Code (6 Digits) <span className="text-[#b08d4f]">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#6f6a63] absolute left-3 top-1/2 -translate-y-1/2 stroke-[1.4]" />
                        <input
                          type="text"
                          maxLength={6}
                          {...register('pincode')}
                          placeholder="e.g. 400050"
                          className={`w-full pl-9 pr-3.5 py-2.5 text-sm border bg-white focus:outline-none transition-colors tracking-wider ${
                            errors.pincode ? 'border-red-400' : 'border-[#ddd5c9] focus:border-[#1a1816]'
                          }`}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => runPincodeCheck(pincodeValue, false)}
                      disabled={checkingPincode || !/^\d{6}$/.test(String(pincodeValue || '').trim())}
                      className="px-5 py-2.5 bg-[#1a1816] hover:bg-[#332f2b] disabled:opacity-45 text-[#fbf9f6] cap text-[10px] transition-colors flex items-center justify-center gap-1.5 shrink-0"
                    >
                      {checkingPincode ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Truck className="w-3.5 h-3.5" />}
                      <span>Check Delivery</span>
                    </button>
                  </div>

                  {errors.pincode && (
                    <p className="text-[11px] text-red-600">{errors.pincode.message}</p>
                  )}

                  {/* PIN Serviceability & Shipping Rate Response Banner */}
                  {deliveryInfo && (
                    <div
                      className={`p-3 border text-xs flex items-start gap-2.5 ${
                        deliveryInfo.serviceable
                          ? 'bg-white border-[#b08d4f]/50 text-[#1a1816]'
                          : 'bg-red-50 border-red-200 text-red-800'
                      }`}
                    >
                      {deliveryInfo.serviceable ? (
                        <CheckCircle2 className="w-4 h-4 text-[#25a35a] shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-normal text-[#1a1816]">
                            {deliveryInfo.serviceable
                              ? `Deliverable to ${deliveryInfo.city ? `${deliveryInfo.city}, ` : ''}${deliveryInfo.state || `PIN ${deliveryInfo.pincode}`}`
                              : `Unserviceable PIN: ${deliveryInfo.pincode}`}
                          </span>
                          {deliveryInfo.serviceable && (
                            <span className="cap text-[9px] text-[#b08d4f]">
                              {deliveryInfo.estimatedDays}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#6f6a63] font-light">
                          {deliveryInfo.message}
                          {deliveryInfo.serviceable && (
                            <>
                              {' '}· COD: {deliveryInfo.codAvailable ? 'Available' : 'Not Available'} · Rate:{' '}
                              {isFreeShipping ? 'FREE' : formatINR(deliveryInfo.shippingCharge)}
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                    Flat / House No., Street, Colony, Landmark <span className="text-[#b08d4f]">*</span>
                  </label>
                  <textarea
                    rows={3}
                    {...register('shippingAddress')}
                    placeholder="e.g. Flat 402, Royal Palms, Linking Road, Near Bandra Station"
                    className={`w-full px-3.5 py-2.5 text-sm border bg-[#fbf9f6] focus:bg-white focus:outline-none transition-colors resize-none ${
                      errors.shippingAddress ? 'border-red-400' : 'border-[#ddd5c9] focus:border-[#1a1816]'
                    }`}
                  />
                  {errors.shippingAddress && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.shippingAddress.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                      City <span className="text-[#b08d4f]">*</span>
                    </label>
                    <input
                      type="text"
                      {...register('city')}
                      placeholder="e.g. Mumbai"
                      className={`w-full px-3.5 py-2.5 text-sm border bg-[#fbf9f6] focus:bg-white focus:outline-none transition-colors ${
                        errors.city ? 'border-red-400' : 'border-[#ddd5c9] focus:border-[#1a1816]'
                      }`}
                    />
                    {errors.city && (
                      <p className="text-[11px] text-red-600 mt-1">{errors.city.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                      State <span className="text-[#b08d4f]">*</span>
                    </label>
                    <select
                      {...register('state')}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                    Special Tailoring or Delivery Instructions <span className="text-[#6f6a63] font-light normal-case tracking-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    {...register('notes')}
                    placeholder="e.g. Custom blouse sleeve length 12 inches, please call after 2 PM"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
                  />
                </div>
              </div>

              {/* 3. Payment Method Selection */}
              <div className="bg-white p-6 border border-[#ddd5c9] space-y-4">
                <div className="flex items-center justify-between border-b border-[#ddd5c9] pb-3">
                  <h2 className="font-serif text-xl font-normal text-[#1a1816] flex items-center gap-2.5">
                    <span className="w-6 h-6 bg-[#1a1816] text-[#fbf9f6] text-[11px] flex items-center justify-center font-sans">
                      3
                    </span>
                    Payment Method
                  </h2>
                  <span className="inline-flex items-center gap-1 cap text-[9px] text-[#6f6a63]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#b08d4f]" /> 100% Encrypted
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Option 1: Razorpay Online */}
                  <div
                    onClick={() => setPaymentMethod('ONLINE')}
                    className={`p-4 border transition-all cursor-pointer ${
                      paymentMethod === 'ONLINE'
                        ? 'border-[#1a1816] bg-[#f1ece4]/40'
                        : 'border-[#ddd5c9] bg-white hover:border-[#6f6a63]'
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
                        className="mt-1 h-4 w-4 accent-[#1a1816] cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <label htmlFor="payment-online" className="font-serif text-base font-normal text-[#1a1816] flex items-center gap-2 cursor-pointer">
                            <CreditCard className="w-4 h-4 stroke-[1.4]" />
                            Pay Online via Razorpay
                          </label>
                          <span className="cap text-[9px] px-2 py-0.5 bg-[#1a1816] text-[#fbf9f6]">
                            Instant Dispatch
                          </span>
                        </div>
                        <p className="text-xs text-[#6f6a63] mt-1 font-light leading-relaxed">
                          UPI (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards, NetBanking, and Wallets.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Option 2: Cash on Delivery */}
                  <div
                    onClick={() => {
                      if (deliveryInfo && deliveryInfo.codAvailable === false) {
                        toast.error('COD is unavailable for the selected PIN code.');
                        return;
                      }
                      setPaymentMethod('COD');
                    }}
                    className={`p-4 border transition-all ${
                      deliveryInfo && deliveryInfo.codAvailable === false
                        ? 'border-[#ddd5c9] bg-[#f1ece4]/30 opacity-60 cursor-not-allowed'
                        : paymentMethod === 'COD'
                        ? 'border-[#1a1816] bg-[#f1ece4]/40 cursor-pointer'
                        : 'border-[#ddd5c9] bg-white hover:border-[#6f6a63] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <input
                        type="radio"
                        id="payment-cod"
                        name="paymentMethod"
                        value="COD"
                        disabled={Boolean(deliveryInfo && deliveryInfo.codAvailable === false)}
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                        className="mt-1 h-4 w-4 accent-[#1a1816] cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="payment-cod" className="font-serif text-base font-normal text-[#1a1816] flex items-center gap-2 cursor-pointer">
                            <Banknote className="w-4 h-4 stroke-[1.4]" />
                            Cash on Delivery (COD)
                          </label>
                          <span className="cap text-[9px] text-[#6f6a63] px-2 py-0.5 border border-[#ddd5c9]">
                            {deliveryInfo && deliveryInfo.codAvailable === false
                              ? 'Unavailable for PIN'
                              : 'Pay at Doorstep'}
                          </span>
                        </div>
                        <p className="text-xs text-[#6f6a63] mt-1 font-light leading-relaxed">
                          Pay with cash or UPI directly to the courier partner upon receiving your insured parcel.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || Boolean(deliveryInfo && !deliveryInfo.serviceable)}
                className="atelier-btn w-full py-4 text-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{paymentMethod === 'ONLINE' ? 'Connecting to Razorpay...' : 'Booking Courier & Placing Order...'}</span>
                  </>
                ) : paymentMethod === 'ONLINE' ? (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pay {formatINR(grandTotal)} via Razorpay</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Confirm COD Order ({formatINR(grandTotal)})</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-[#6f6a63] flex items-center justify-center gap-1.5 font-light">
                <ShieldCheck className="w-4 h-4 text-[#b08d4f] stroke-[1.4]" />
                <span>Automated Pan-India shipment &amp; live tracking link created upon confirmation.</span>
              </p>
            </form>
          </div>

          {/* Order Summary Sidebar (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#ddd5c9] p-6 sticky top-28">
              <div className="flex items-center justify-between pb-4 border-b border-[#ddd5c9]">
                <h2 className="font-serif text-xl font-normal text-[#1a1816] flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 stroke-[1.4]" />
                  <span>Order Summary ({items.length})</span>
                </h2>
                <Link href="/cart" className="cap text-[10px] text-[#6f6a63] hover:text-[#1a1816] atelier-link">
                  Edit Bag
                </Link>
              </div>

              {/* Items */}
              <div className="py-4 space-y-3 max-h-60 overflow-y-auto divide-y divide-[#ddd5c9]/60 pr-1">
                {items.map((item) => (
                  <div key={item.variantId} className="pt-3 first:pt-0 flex gap-3 items-center">
                    <div className="relative w-14 aspect-[3/4] rounded-[6px] overflow-hidden bg-[#f1ece4] flex-shrink-0">
                      <Image
                        src={item.image || '/logo/logo.png'}
                        alt={item.title || item.name}
                        fill
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif text-sm font-normal text-[#1a1816] line-clamp-1">
                        {item.title || item.name}
                      </h4>
                      <p className="text-[11px] text-[#6f6a63] font-light">
                        Size: {item.sizeName || item.size} {item.colorName || item.color ? `· ${item.colorName || item.color}` : ''}
                      </p>
                      <p className="text-[11px] text-[#6f6a63] font-light">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-[#1a1816]">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="py-4 border-t border-b border-[#ddd5c9]">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-2.5 bg-[#f1ece4] border border-[#ddd5c9]">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#b08d4f]" />
                      <div>
                        <span className="cap text-[10px] text-[#1a1816]">{appliedCoupon.code}</span>
                        <p className="text-[11px] text-[#25a35a]">Saved {formatINR(appliedCoupon.discountAmount)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="cap text-[10px] text-[#6f6a63] hover:text-[#1a1816]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex border-b border-[#1a1816]">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="COUPON CODE"
                      className="flex-1 py-2 text-xs uppercase tracking-wider bg-transparent focus:outline-none text-[#1a1816] placeholder:text-[#6f6a63]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={isValidatingCoupon || !couponInput.trim()}
                      className="cap text-[10px] text-[#1a1816] hover:text-[#b08d4f] disabled:opacity-40 pl-3"
                    >
                      {isValidatingCoupon ? '...' : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              {/* Financial Breakdown */}
              <div className="py-4 space-y-2.5 text-xs border-b border-[#ddd5c9]">
                <div className="flex justify-between text-[#6f6a63]">
                  <span>Bag Subtotal</span>
                  <span className="text-[#1a1816]">{formatINR(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#25a35a]">
                    <span>Coupon Discount</span>
                    <span>- {formatINR(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-[#6f6a63]">
                  <span className="flex items-center gap-1.5">
                    <span>
                      {deliveryInfo?.courierPartner
                        ? `Delivery (${deliveryInfo.courierPartner})`
                        : 'Pan-India Delivery'}
                    </span>
                    {isFreeShipping && (
                      <span className="cap text-[9px] px-1.5 py-0.5 bg-[#f1ece4] text-[#1a1816]">
                        Free
                      </span>
                    )}
                  </span>
                  <span className="text-[#1a1816]">
                    {isFreeShipping ? '₹0' : formatINR(shippingCharge)}
                  </span>
                </div>

                {deliveryInfo?.serviceable && (
                  <div className="flex justify-between text-[11px] text-[#6f6a63] font-light">
                    <span>Estimated Arrival</span>
                    <span className="text-[#1a1816]">{deliveryInfo.estimatedDays}</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="pt-4">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="cap text-[#1a1816]">Total Amount</span>
                  <span className="font-serif text-2xl font-normal text-[#1a1816]">
                    {formatINR(grandTotal)}
                  </span>
                </div>
                <p className="text-[11px] text-[#6f6a63] font-light">
                  {paymentMethod === 'ONLINE'
                    ? 'Payable securely online via Razorpay'
                    : 'Payable on Delivery (COD)'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
