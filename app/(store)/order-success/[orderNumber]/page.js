'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  MessageCircle,
  Package,
  PhoneCall,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  Scissors,
} from 'lucide-react';

export default function OrderSuccessPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderNumber = params?.orderNumber || 'MC-2026-000001';

  // WhatsApp click-to-chat URL with prefilled message
  const whatsappUrl = useMemo(() => {
    const boutiquePhone = '919829356967'; // Muskan Collection WhatsApp
    const message = `Hello Muskan Collection, I have just placed order #${orderNumber}. Please confirm my order details and dispatch timeline.`;
    return `https://wa.me/${boutiquePhone}?text=${encodeURIComponent(message)}`;
  }, [orderNumber]);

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
          <div className="relative z-10 inline-block bg-blush/30 border border-rose-gold/30 rounded-2xl px-6 py-4 mb-8">
            <div className="text-xs uppercase tracking-widest text-deep-rose/80 font-medium">
              Order Reference Number
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold text-burgundy tracking-wider mt-1">
              #{orderNumber}
            </div>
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
                <p className="text-[11px] text-ink/70 mt-1">Pay on delivery after receiving your parcel.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Boutique Contact Footnote */}
        <div className="mt-8 text-center text-xs text-deep-rose/80 space-y-2">
          <p>
            Questions about your order? Call our boutique concierge at{' '}
            <a href="tel:+919890146340" className="font-semibold text-burgundy hover:underline">
              +91 98901 46340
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