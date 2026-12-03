'use client';

import { Suspense, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  MessageCircle,
  Package,
  PhoneCall,
  ArrowRight,
  ShieldCheck,
  Truck,
  Scissors,
  CreditCard,
  Banknote,
  Clock,
  AlertCircle,
} from 'lucide-react';

function OrderSuccessContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderNumber = params?.orderNumber || 'MC-2026-000001';
  const payment = searchParams.get('payment');
  const paymentId = searchParams.get('paymentId');
  const phone = searchParams.get('phone') || '';
  const awb = searchParams.get('awb') || '';
  const courier = searchParams.get('courier') || '';

  const trackHref = useMemo(() => {
    const query = new URLSearchParams({ orderNumber });
    if (phone) query.set('phone', phone);
    return `/track-order?${query.toString()}`;
  }, [orderNumber, phone]);

  const whatsappUrl = useMemo(() => {
    const boutiquePhone = '919829356967';
    const message =
      payment === 'online'
        ? `Hello Muskan Collection, I have placed order #${orderNumber} and completed payment via Razorpay (ID: ${paymentId || 'Verified'}).${awb ? ` AWB: ${awb}.` : ''} Please confirm my dispatch timeline.`
        : `Hello Muskan Collection, I have just placed order #${orderNumber}.${awb ? ` AWB: ${awb}.` : ''} Please confirm my order details and dispatch timeline.`;
    return `https://wa.me/${boutiquePhone}?text=${encodeURIComponent(message)}`;
  }, [orderNumber, payment, paymentId, awb]);

  return (
    <div className="bg-[#fbf9f6] min-h-screen py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#ddd5c9] p-6 sm:p-10 text-center">
          {/* Check Icon */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#f1ece4] border border-[#ddd5c9] flex items-center justify-center mx-auto mb-6 text-[var(--text-primary)]">
            <CheckCircle2 className="w-9 h-9 stroke-[1.3] text-[var(--text-primary)]" />
          </div>

          <div className="space-y-2 mb-6">
            <span className="cap text-[#b08d4f] block">Order Placed Successfully</span>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[var(--text-primary)]">
              Thank You for Your Order
            </h1>
            <p className="text-sm text-[var(--text-muted)] font-light max-w-lg mx-auto">
              Your couture ensemble is reserved and your courier dispatch has been initiated.
            </p>
          </div>

          {/* Order Reference & AWB Box */}
          <div className="inline-block bg-[#f1ece4]/60 border border-[#ddd5c9] px-7 py-4 mb-5">
            <div className="cap text-xs text-[var(--text-muted)]">Order Reference Number</div>
            <div className="font-serif text-2xl sm:text-3xl font-normal text-[var(--text-primary)] tracking-wider mt-1">
              #{orderNumber}
            </div>
            {awb && (
              <div className="mt-2 pt-2 border-t border-[#ddd5c9] text-xs text-[var(--text-muted)]">
                Courier: <strong className="font-normal text-[var(--text-primary)]">{courier || 'Express Partner'}</strong> · AWB:{' '}
                <strong className="font-mono font-normal text-[var(--text-primary)]">{awb}</strong>
              </div>
            )}
          </div>

          {/* Payment Status Pill */}
          <div className="mb-8">
            {payment === 'online' && (
              <div className="inline-flex flex-col items-center gap-1 px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                <span className="flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  Payment Verified via Razorpay (Paid)
                </span>
                {paymentId && (
                  <span className="text-xs text-emerald-700/80 font-mono">
                    Payment ID: {paymentId}
                  </span>
                )}
              </div>
            )}
            {payment === 'cod' && (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#f1ece4] border border-[#ddd5c9] text-[var(--text-primary)] text-xs">
                <Banknote className="w-4 h-4 text-[#b08d4f]" />
                <span>Payment Method: Cash on Delivery (Pay at Doorstep)</span>
              </div>
            )}
            {payment === 'pending' && (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Payment Status: Pending Confirmation</span>
              </div>
            )}
            {payment === 'failed' && (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-50 border border-red-200 text-red-800 text-xs">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>Online Payment Incomplete — Concierge will assist via WhatsApp</span>
              </div>
            )}
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#25a35a] hover:bg-[#1e8a4b] text-white cap text-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Confirm on WhatsApp</span>
            </a>
            <Link href={trackHref} className="atelier-btn">
              <Package className="w-4 h-4 stroke-[1.4]" />
              <span>Track Shipment Live</span>
            </Link>
          </div>

          {/* What Happens Next Timeline */}
          <div className="text-left border-t border-[#ddd5c9] pt-8 mt-8">
            <h3 className="font-serif text-xl font-normal text-[var(--text-primary)] text-center mb-6">
              What Happens Next
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
              <div className="flex flex-col items-center p-4 bg-[#f1ece4]/45 border border-[#ddd5c9]">
                <PhoneCall className="w-5 h-5 text-[var(--text-primary)] stroke-[1.3] mb-2" />
                <h4 className="cap text-xs text-[var(--text-primary)]">1. Order Confirmed</h4>
                <p className="text-xs text-[var(--text-muted)] font-light mt-1">
                  Order details &amp; sizing verified.
                </p>
              </div>

              <div className="flex flex-col items-center p-4 bg-[#f1ece4]/45 border border-[#ddd5c9]">
                <Scissors className="w-5 h-5 text-[var(--text-primary)] stroke-[1.3] mb-2" />
                <h4 className="cap text-xs text-[var(--text-primary)]">2. Quality Check</h4>
                <p className="text-xs text-[var(--text-muted)] font-light mt-1">
                  Inspection &amp; protective packaging.
                </p>
              </div>

              <div className="flex flex-col items-center p-4 bg-[#f1ece4]/45 border border-[#ddd5c9]">
                <Truck className="w-5 h-5 text-[var(--text-primary)] stroke-[1.3] mb-2" />
                <h4 className="cap text-xs text-[var(--text-primary)]">3. Courier Pickup</h4>
                <p className="text-xs text-[var(--text-muted)] font-light mt-1">
                  {awb ? `Booked (${awb})` : 'Automatic AWB tracking assigned.'}
                </p>
              </div>

              <div className="flex flex-col items-center p-4 bg-[#f1ece4]/45 border border-[#ddd5c9]">
                <ShieldCheck className="w-5 h-5 text-[var(--text-primary)] stroke-[1.3] mb-2" />
                <h4 className="cap text-xs text-[var(--text-primary)]">4. Doorstep Delivery</h4>
                <p className="text-xs text-[var(--text-muted)] font-light mt-1">
                  {payment === 'online'
                    ? 'Prepaid insured parcel delivery.'
                    : 'Pay on delivery at your doorstep.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Footnote */}
        <div className="mt-8 text-center text-xs text-[var(--text-muted)] space-y-2 font-light">
          <p>
            Need help? Call concierge at{' '}
            <a href="tel:+919829356967" className="text-[var(--text-primary)] atelier-link">
              +91 98293 56967
            </a>{' '}
            or email{' '}
            <a href="mailto:contact@muskancollection.com" className="text-[var(--text-primary)] atelier-link">
              contact@muskancollection.com
            </a>
          </p>
          <div className="pt-2">
            <Link href="/collections" className="inline-flex items-center gap-1.5 cap text-xs text-[var(--text-primary)] hover:text-[#b08d4f]">
              <span>Continue Exploring Collections</span>
              <ArrowRight className="w-3.5 h-3.5" />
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
        <div className="min-h-screen bg-[#fbf9f6] flex items-center justify-center">
          <div className="w-6 h-6 border border-[#1a1816] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
