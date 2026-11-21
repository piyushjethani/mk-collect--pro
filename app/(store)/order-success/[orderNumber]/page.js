'use client';

import { Suspense, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  MessageCircle,
  Package,
  PhoneCall,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  Scissors,
  CreditCard,
  Banknote,
  AlertCircle,
} from 'lucide-react';

function OrderSuccessContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderNumber = params?.orderNumber || 'MC-2026-000001';
  const payment = searchParams.get('payment'); // 'online' | 'cod' | 'pending' | 'failed'
  const paymentId = searchParams.get('paymentId');

  // WhatsApp click-to-chat URL with prefilled message
  const whatsappUrl = useMemo(() => {
    const boutiquePhone = '919829356967'; // Muskan Collection WhatsApp
    const message = payment === 'online'
      ? `Hello Muskan Collection, I have placed order #${orderNumber} and completed payment via Razorpay (ID: ${paymentId || 'Verified'}). Please confirm my order details and dispatch timeline.`
      : `Hello Muskan Collection, I have just placed order #${orderNumber}. Please confirm my order details and dispatch timeline.`;
    return `https://wa.me/${boutiquePhone}?text=${encodeURIComponent(message)}`;
  }, [orderNumber, payment, paymentId]);

  return (
    <div className="bg-offwhite min-h-screen py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Celebration Header Card */}
        <div className="bg-white rounded-3xl border border-rose-light shadow-md p-6 sm:p-10 text-center relative overflow-hidden">
          {/* Subtle Decorative Arch Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-blush/60 rounded-b-full -z-0 blur-2xl" />

          {/* Success Check Badge */}
          <div className="relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-blush/60 border-2 border-champagne/40 flex items-center justify-center mx-auto mb-6 text-burgundy shadow-inner">
            <CheckCircle2 className="w-12 h-12 sm:w-14 sm:h-14 stroke-[1.8] text-burgundy" />
          </div>

          <div className="relative z-10 space-y-2 mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush text-burgundy text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 text-champagne" /> Order Placed Successfully
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">
              Thank You for Your Order!
            </h1>
            <p className="text-sm sm:text-base text-ink/75 max-w-lg mx-auto">
              Your luxury ensemble is now reserved. Our boutique stylists are preparing your order for personal confirmation.
            </p>
          </div>

          {/* Order Reference Box */}
          <div className="relative z-10 inline-block bg-blush/30 border border-rose-gold/30 rounded-2xl px-6 py-4 mb-4">
            <div className="text-xs uppercase tracking-widest text-deep-rose/80 font-medium">
              Order Reference Number
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold text-burgundy tracking-wider mt-1">
              #{orderNumber}
            </div>
          </div>

          {/* Payment Status Pill */}
          <div className="relative z-10 mb-8">
            {payment === 'online' && (
              <div className="inline-flex flex-col items-center gap-1 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                <span className="font-semibold flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  Payment Verified via Razorpay (Paid)
                </span>
                {paymentId && (
                  <span className="text-[11px] text-emerald-700/80 font-mono">
                    Payment ID: {paymentId}
                  </span>
                )}
              </div>
            )}
            {payment === 'cod' && (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                <Banknote className="w-4 h-4 text-amber-600" />
                Payment Method: Cash on Delivery (Pay at Doorstep)
              </div>
            )}
            {payment === 'pending' && (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold">
                <Clock className="w-4 h-4 text-blue-600" />
                Payment Status: Pending Boutique Confirmation
              </div>
            )}
            {payment === 'failed' && (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 text-red-600" />
                Online Payment Incomplete — Boutique Concierge will assist via WhatsApp/Phone
              </div>
            )}
          </div>

          {/* Action CTAs: WhatsApp Primary Button */}
          <div className="relative z-10 flex flex-col sm:flex-row gap-3 justify-center mb-8">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-all shadow-md hover:shadow-lg"
            >
              <MessageCircle className="w-5 h-5 fill-white text-emerald-600" />
              Confirm on WhatsApp (Instant)
            </a>
            <Link
              href={`/track-order?orderNumber=${encodeURIComponent(orderNumber)}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-burgundy hover:bg-deep-rose text-white font-semibold text-sm transition-all shadow-md"
            >
              <Package className="w-4 h-4" />
              Track Order Status
            </Link>
          </div>

          {/* What Happens Next Timeline */}
          <div className="relative z-10 text-left border-t border-rose-light pt-8 mt-8">
            <h3 className="font-serif text-lg font-bold text-burgundy text-center mb-6">
              What Happens Next?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
              <div className="flex flex-col items-center p-3 rounded-xl bg-blush/20">
                <div className="w-10 h-10 rounded-full bg-white border border-rose-gold/40 flex items-center justify-center text-burgundy mb-2">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-burgundy">1. Boutique Call</h4>
                <p className="text-[11px] text-ink/70 mt-1">Our team calls you to confirm order & sizing.</p>
              </div>

              <div className="flex flex-col items-center p-3 rounded-xl bg-blush/20">
                <div className="w-10 h-10 rounded-full bg-white border border-rose-gold/40 flex items-center justify-center text-burgundy mb-2">
                  <Scissors className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-burgundy">2. Quality Check</h4>
                <p className="text-[11px] text-ink/70 mt-1">Inspection by senior boutique artisans.</p>
              </div>

              <div className="flex flex-col items-center p-3 rounded-xl bg-blush/20">
                <div className="w-10 h-10 rounded-full bg-white border border-rose-gold/40 flex items-center justify-center text-burgundy mb-2">
                  <Truck className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-burgundy">3. Express Dispatch</h4>
                <p className="text-[11px] text-ink/70 mt-1">Dispatched with live tracking link.</p>
              </div>

              <div className="flex flex-col items-center p-3 rounded-xl bg-blush/20">
                <div className="w-10 h-10 rounded-full bg-white border border-rose-gold/40 flex items-center justify-center text-burgundy mb-2">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-burgundy">4. Doorstep Delivery</h4>
                <p className="text-[11px] text-ink/70 mt-1">
                  {payment === 'online'
                    ? 'Handed over directly (Prepaid ₹0 balance).'
                    : 'Pay on delivery after receiving your parcel.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Boutique Contact Footnote */}
        <div className="mt-8 text-center text-xs text-deep-rose/80 space-y-2">
          <p>
            Questions about your order? Call our boutique concierge at{' '}
            <a href="tel:+919829356967" className="font-semibold text-burgundy hover:underline">
              +91 98293 56967
            </a>{' '}
            or email{' '}
            <a href="mailto:info@muskancollection.com" className="font-semibold text-burgundy hover:underline">
              info@muskancollection.com
            </a>
          </p>
          <div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-1 text-burgundy font-semibold hover:underline"
            >
              Continue Exploring Collections <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-offwhite flex items-center justify-center">
          <div className="text-center">
            <Sparkles className="w-8 h-8 text-burgundy animate-spin mx-auto mb-2" />
            <p className="text-xs text-deep-rose font-medium">Loading order confirmation...</p>
          </div>
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
