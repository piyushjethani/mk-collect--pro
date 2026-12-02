'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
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
    .min(10, 'Please enter complete house/street address and landmark (min 10 characters)'),
  city: z.string().min(2, 'Please enter your city / town'),
  state: z.string().min(2, 'Please enter or select your state'),
  pincode: z.string().regex(/^\d{6}$/, 'Please enter a valid 6-digit Indian PIN code'),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional(),
});

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
  'North East', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi NCR', 'Jammu & Kashmir',
];

const PAYMENT_OPTIONS = [
  { id: 'upi', label: 'UPI', mode: 'ONLINE' },
  { id: 'card', label: 'Card', mode: 'ONLINE' },
  { id: 'netbanking', label: 'Net banking', mode: 'ONLINE' },
  { id: 'wallet', label: 'Wallet', mode: 'ONLINE' },
  { id: 'cod', label: 'Cash on delivery', mode: 'COD' },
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

  const [activeStep, setActiveStep] = useState(1);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliverySpeed, setDeliverySpeed] = useState('standard');
  const [selectedPaymentOption, setSelectedPaymentOption] = useState('upi');
  const [paymentMethod, setPaymentMethod] = useState('ONLINE');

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
          if (res.city && !getValues('city')?.trim()) {
            setValue('city', res.city, { shouldValidate: true });
          }
          if (res.state && INDIAN_STATES.includes(res.state)) {
            setValue('state', res.state, { shouldValidate: true });
          }
          if (!res.codAvailable && paymentMethod === 'COD') {
            setPaymentMethod('ONLINE');
            setSelectedPaymentOption('upi');
            toast.info('COD is unavailable for this PIN code. Switched to Online Payment.');
          }
          if (!silent) {
            toast.success(`Delivery available to ${cleanPin} (${res.estimatedDays})`);
          }
        } else if (!silent) {
          toast.error(res?.message || `Delivery not available to PIN ${cleanPin}`);
        }
      } catch (err) {
        if (!silent) toast.error(err.message || 'Could not verify PIN code serviceability.');
      } finally {
        setCheckingPincode(false);
      }
    },
    [subtotal, paymentMethod, getValues, setValue]
  );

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

  useEffect(() => {
    if (!initialized) {
      hydrateSession();
    } else if (!isAuthenticated) {
      toast.info('Please sign in to your account to book your order.');
      router.replace('/auth?redirect=/checkout');
    }
  }, [initialized, isAuthenticated, hydrateSession, router]);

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

  const handleSelectPaymentOption = (opt) => {
    if (opt.mode === 'COD' && deliveryInfo && deliveryInfo.codAvailable === false) {
      toast.error('COD is unavailable for the selected PIN code.');
      return;
    }
    setActiveStep(3);
    setSelectedPaymentOption(opt.id);
    setPaymentMethod(opt.mode);
  };

  const scrollToSection = (stepNum, id) => {
    setActiveStep(stepNum);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const onSubmit = async (formData) => {
    if (items.length === 0) {
      toast.error('Your shopping bag is empty');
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
      const deliveryNote =
        deliverySpeed === 'express' ? '[Express Delivery Requested] ' : '';
      const combinedNotes = `${deliveryNote}${formData.notes?.trim() || ''}`.trim() || null;

      const orderPayload = {
        customerName: formData.customerName.trim(),
        customerPhone: formData.customerPhone.trim(),
        customerEmail: formData.customerEmail?.trim() || null,
        shippingAddress: formData.shippingAddress.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        notes: combinedNotes,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        paymentMethod,
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      };

      const result = await createOrder(orderPayload);

      if (paymentMethod === 'ONLINE') {
        const isLoaded = await loadRazorpayScript();
        if (!isLoaded) {
          toast.error(
            'Unable to connect to Razorpay payment gateway. Please try again or choose Cash on Delivery.'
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
            color: '#111111',
          },
          modal: {
            ondismiss: function () {
              toast.info('Payment window closed. Your order is reserved; you can track status anytime.');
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
      <div className="min-h-[60vh] flex items-center justify-center bg-[var(--bg2)] py-12">
        <div className="text-center">
          <Loader2 className="w-7 h-7 text-[var(--ink)] animate-spin mx-auto mb-4" />
          <p className="text-[var(--mute)] text-xs cap">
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
    <div className="bg-[var(--bg2)] min-h-screen py-10 sm:py-14 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-14">
        {/* Sharp Step Tabs Matching Wireframe Reference */}
        <div className="flex flex-wrap items-center gap-2.5 mb-8">
          {[
            { step: 1, label: '1 Address', target: 'checkout-address' },
            { step: 2, label: '2 Delivery', target: 'checkout-delivery' },
            { step: 3, label: '3 Payment', target: 'checkout-payment' },
          ].map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => scrollToSection(s.step, s.target)}
              className={`px-4 py-2 border text-xs transition-colors ${
                activeStep === s.step
                  ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)]'
                  : 'bg-transparent text-[var(--mute)] border-[var(--ink)]/55 hover:text-[var(--ink)] hover:border-[var(--ink)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Address, Delivery & Payment */}
          <div className="lg:col-span-8 space-y-10">
            {/* Section 1: Contact & Address */}
            <section id="checkout-address" onFocus={() => setActiveStep(1)}>
              <h1 className="font-serif text-[clamp(28px,3.6vw,38px)] font-normal text-[var(--ink)] leading-tight">
                Contact &amp; address
              </h1>
              <p className="text-xs text-[var(--mute)] font-light mt-1 mb-5">
                Signed in as <span className="text-[var(--ink)] underline underline-offset-4">{customer?.name || 'Patron'}</span> · Pan-India courier delivery
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[var(--mute)] mb-1.5">
                    Full name
                  </label>
                  <input
                    type="text"
                    {...register('customerName')}
                    placeholder="Ananya Sharma"
                    className={`w-full px-3.5 py-2.5 text-sm border bg-[var(--surface)] text-[var(--ink)] focus:outline-none ${
                      errors.customerName ? 'border-red-500' : 'border-[var(--ink)]/55 focus:border-[var(--ink)]'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.customerName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-[var(--mute)] mb-1.5">
                    Mobile number
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    {...register('customerPhone')}
                    placeholder="9890146340"
                    className={`w-full px-3.5 py-2.5 text-sm border bg-[var(--surface)] text-[var(--ink)] focus:outline-none ${
                      errors.customerPhone ? 'border-red-500' : 'border-[var(--ink)]/55 focus:border-[var(--ink)]'
                    }`}
                  />
                  {errors.customerPhone && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.customerPhone.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-[var(--mute)] mb-1.5">
                    Pincode
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      {...register('pincode')}
                      placeholder="400001"
                      className={`flex-1 px-3.5 py-2.5 text-sm border bg-[var(--surface)] text-[var(--ink)] focus:outline-none ${
                        errors.pincode ? 'border-red-500' : 'border-[var(--ink)]/55 focus:border-[var(--ink)]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => runPincodeCheck(pincodeValue, false)}
                      disabled={checkingPincode || !/^\d{6}$/.test(String(pincodeValue || '').trim())}
                      className="px-4 py-2.5 border border-[var(--ink)]/65 bg-transparent hover:bg-[var(--btn)] hover:text-[var(--btnink)] disabled:opacity-45 cap text-[10px] text-[var(--ink)] transition-colors"
                    >
                      {checkingPincode ? '...' : 'Check'}
                    </button>
                  </div>
                  {errors.pincode && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.pincode.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-[var(--mute)] mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    {...register('city')}
                    placeholder="Mumbai"
                    className={`w-full px-3.5 py-2.5 text-sm border bg-[var(--surface)] text-[var(--ink)] focus:outline-none ${
                      errors.city ? 'border-red-500' : 'border-[var(--ink)]/55 focus:border-[var(--ink)]'
                    }`}
                  />
                  {errors.city && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.city.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-[var(--mute)] mb-1.5">
                    State
                  </label>
                  <select
                    {...register('state')}
                    className="w-full px-3.5 py-2.5 text-sm border border-[var(--ink)]/55 bg-[var(--surface)] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[var(--mute)] mb-1.5">
                    House / street
                  </label>
                  <input
                    type="text"
                    {...register('shippingAddress')}
                    placeholder="Flat 402, Linking Road, Bandra"
                    className={`w-full px-3.5 py-2.5 text-sm border bg-[var(--surface)] text-[var(--ink)] focus:outline-none ${
                      errors.shippingAddress ? 'border-red-500' : 'border-[var(--ink)]/55 focus:border-[var(--ink)]'
                    }`}
                  />
                  {errors.shippingAddress && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.shippingAddress.message}</p>
                  )}
                </div>
              </div>

              {deliveryInfo && (
                <div
                  className={`mt-4 p-3.5 border text-xs flex items-center gap-2.5 ${
                    deliveryInfo.serviceable
                      ? 'border-[var(--ink)]/45 bg-[var(--surface)] text-[var(--ink)]'
                      : 'border-red-400 bg-red-50 text-red-800'
                  }`}
                >
                  {deliveryInfo.serviceable ? (
                    <CheckCircle2 className="w-4 h-4 text-[#25a35a] shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  )}
                  <span>
                    {deliveryInfo.serviceable
                      ? `Deliverable to PIN ${deliveryInfo.pincode} (${deliveryInfo.estimatedDays}) · COD ${
                          deliveryInfo.codAvailable ? 'available' : 'unavailable'
                        }`
                      : deliveryInfo.message || `PIN ${deliveryInfo.pincode} is currently unserviceable.`}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-xs text-[var(--mute)] mb-1.5">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    {...register('customerEmail')}
                    placeholder="ananya@example.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-[var(--ink)]/55 bg-[var(--surface)] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--mute)] mb-1.5">
                    Tailoring / delivery note (optional)
                  </label>
                  <input
                    type="text"
                    {...register('notes')}
                    placeholder="Call before dispatch, sleeve note..."
                    className="w-full px-3.5 py-2.5 text-sm border border-[var(--ink)]/55 bg-[var(--surface)] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Delivery */}
            <section id="checkout-delivery">
              <h2 className="font-serif text-[clamp(26px,3.2vw,34px)] font-normal text-[var(--ink)] mb-4">
                Delivery
              </h2>

              <div className="space-y-3">
                <label
                  onClick={() => {
                    setActiveStep(2);
                    setDeliverySpeed('standard');
                  }}
                  className={`flex items-center gap-3.5 p-4 border cursor-pointer transition-colors ${
                    deliverySpeed === 'standard'
                      ? 'border-[var(--ink)] bg-[var(--surface)]'
                      : 'border-[var(--ink)]/45 bg-[var(--surface)]/60 hover:border-[var(--ink)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliverySpeed"
                    checked={deliverySpeed === 'standard'}
                    onChange={() => {
                      setActiveStep(2);
                      setDeliverySpeed('standard');
                    }}
                    className="h-4 w-4 accent-[#111111]"
                  />
                  <span className="text-sm text-[var(--ink)] font-light">
                    Standard · {deliveryInfo?.estimatedDays || '3–5 days'} ·{' '}
                    <span className="font-normal">{isFreeShipping ? 'Free' : formatINR(shippingCharge)}</span>
                  </span>
                </label>

                <label
                  onClick={() => {
                    setActiveStep(2);
                    setDeliverySpeed('express');
                  }}
                  className={`flex items-center gap-3.5 p-4 border cursor-pointer transition-colors ${
                    deliverySpeed === 'express'
                      ? 'border-[var(--ink)] bg-[var(--surface)]'
                      : 'border-[var(--ink)]/45 bg-[var(--surface)]/60 hover:border-[var(--ink)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliverySpeed"
                    checked={deliverySpeed === 'express'}
                    onChange={() => {
                      setActiveStep(2);
                      setDeliverySpeed('express');
                    }}
                    className="h-4 w-4 accent-[#111111]"
                  />
                  <span className="text-sm text-[var(--ink)] font-light">
                    Express · 1–2 days · Priority boutique dispatch
                  </span>
                </label>
              </div>
            </section>

            {/* Section 3: Payment */}
            <section id="checkout-payment">
              <h2 className="font-serif text-[clamp(26px,3.2vw,34px)] font-normal text-[var(--ink)] mb-4">
                Payment
              </h2>

              <div className="space-y-3">
                {PAYMENT_OPTIONS.map((opt) => {
                  const isCodBlocked =
                    opt.mode === 'COD' && deliveryInfo && deliveryInfo.codAvailable === false;
                  const isSelected = selectedPaymentOption === opt.id;

                  return (
                    <label
                      key={opt.id}
                      onClick={() => handleSelectPaymentOption(opt)}
                      className={`flex items-center justify-between gap-3 p-4 border transition-colors ${
                        isCodBlocked
                          ? 'border-[var(--ink)]/25 opacity-50 cursor-not-allowed bg-[var(--surface)]/40'
                          : isSelected
                            ? 'border-[var(--ink)] bg-[var(--surface)] cursor-pointer'
                            : 'border-[var(--ink)]/45 bg-[var(--surface)]/60 hover:border-[var(--ink)] cursor-pointer'
                      }`}
                    >
                      <span className="flex items-center gap-3.5 text-sm text-[var(--ink)] font-light">
                        <input
                          type="radio"
                          name="paymentOption"
                          disabled={Boolean(isCodBlocked)}
                          checked={isSelected}
                          onChange={() => handleSelectPaymentOption(opt)}
                          className="h-4 w-4 accent-[#111111]"
                        />
                        <span>{opt.label}</span>
                      </span>
                      {isCodBlocked && (
                        <span className="text-[11px] text-[var(--mute)]">Unavailable for PIN</span>
                      )}
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Sharp Bordered Order Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="border border-[var(--ink)]/70 bg-[var(--surface)] p-6 sm:p-7 sticky top-24">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-normal text-[var(--ink)]">
                  Order summary
                </h2>
                <Link
                  href="/cart"
                  className="text-xs text-[var(--mute)] hover:text-[var(--ink)] underline underline-offset-4"
                >
                  Edit bag
                </Link>
              </div>

              {/* Items List */}
              <div className="space-y-4 pb-5 border-b border-[var(--line)] max-h-64 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.variantId} className="flex items-center gap-3.5">
                    <div className="relative w-14 h-16 bg-[var(--line)] shrink-0 overflow-hidden">
                      <Image
                        src={item.image || '/logo/logo.png'}
                        alt={item.title || item.name}
                        fill
                        unoptimized={(item.image || '').startsWith('/uploads')}
                        className="object-cover object-top"
                        sizes="56px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-[var(--ink)] font-normal truncate">
                        {item.title || item.name} × {item.quantity}
                      </p>
                      <p className="text-[11px] text-[var(--mute)] font-light">
                        Size {item.sizeName || item.size || 'Std'} · {formatINR(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Input */}
              <div className="py-4 border-b border-[var(--line)]">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--ink)] uppercase tracking-wider">
                      {appliedCoupon.code} (−{formatINR(discountAmount)})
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
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code"
                      className="flex-1 px-3 py-2 text-xs uppercase border border-[var(--ink)]/50 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={isValidatingCoupon || !couponInput.trim()}
                      className="px-4 py-2 border border-[var(--ink)]/65 hover:bg-[var(--btn)] hover:text-[var(--btnink)] disabled:opacity-45 cap text-[10px] text-[var(--ink)] transition-colors"
                    >
                      {isValidatingCoupon ? '...' : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              {/* Financial Totals */}
              <div className="py-4 space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between text-[var(--mute)]">
                  <span>Subtotal</span>
                  <span className="text-[var(--ink)]">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[var(--mute)]">
                  <span>Discount</span>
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
                <div className="flex justify-between items-baseline pt-3 border-t border-[var(--ink)]/45">
                  <span className="text-sm font-medium text-[var(--ink)]">Total</span>
                  <span className="text-base font-medium text-[var(--ink)]">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || Boolean(deliveryInfo && !deliveryInfo.serviceable)}
                className="w-full py-3.5 mt-2 bg-[var(--btn)] text-[var(--btnink)] border border-[var(--btn)] hover:bg-transparent hover:text-[var(--ink)] disabled:opacity-45 cap text-[11px] tracking-[0.22em] transition-colors flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isSubmitting ? 'Processing...' : 'Place order'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
