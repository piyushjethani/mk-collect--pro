'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  Package,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  MapPin,
  PhoneCall,
  ExternalLink,
  AlertCircle,
  Loader2,
  Calendar,
  MessageCircle,
} from 'lucide-react';
import { trackOrder } from '@/services/order.service';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

const STATUS_STEPS = [
  { key: 'PENDING', label: 'Order Placed', desc: 'Awaiting boutique review' },
  { key: 'CONFIRMED', label: 'Order Confirmed', desc: 'Verified by boutique team' },
  { key: 'PROCESSING', label: 'Tailoring & Packing', desc: 'Crafting & inspection' },
  { key: 'SHIPPED', label: 'Dispatched', desc: 'Handed over to courier' },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Received by customer' },
];

export default function TrackOrderPage() {
  const searchParams = useSearchParams();
  const initialOrderNumber = searchParams.get('orderNumber') || '';
  const initialPhone = searchParams.get('phone') || '';

  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchTracking = async (num, ph) => {
    if (!num.trim() || !ph.trim()) {
      toast.error('Please enter both Order Number and Mobile Number');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setOrderData(null);

    try {
      const data = await trackOrder(num.trim(), ph.trim());
      setOrderData(data);
    } catch (err) {
      console.error('[Track Order Error]', err);
      setErrorMessage(
        err.message || 'No order found matching this order number and mobile number. Please check the details.'
      );
      toast.error('Order not found with provided credentials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber && initialPhone) {
      fetchTracking(initialOrderNumber, initialPhone);
    }
  }, [initialOrderNumber, initialPhone]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchTracking(orderNumber, phone);
  };

  // Determine current step index in pipeline
  const currentStepIndex = orderData
    ? STATUS_STEPS.findIndex((s) => s.key === orderData.status)
    : -1;

  return (
    <div className="bg-offwhite min-h-screen py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blush text-burgundy text-xs font-semibold uppercase tracking-wider mb-2">
            <Package className="w-3.5 h-3.5 text-champagne" /> Live Shipment Tracking
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">
            Track Your Boutique Order
          </h1>
          <p className="text-sm text-ink/70 mt-1 max-w-md mx-auto">
            Enter your order reference number and the mobile number used during checkout.
          </p>
        </div>

        {/* Tracking Form Card */}
        <div className="bg-white rounded-2xl border border-rose-light shadow-sm p-6 sm:p-8 mb-10">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Order Number
              </label>
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="e.g. MC-2026-000001"
                required
                className="w-full px-4 py-2.5 text-sm uppercase tracking-wider rounded-lg border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 9890146340"
                required
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/50 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Track
                  </>
                )}
              </button>
            </div>
          </form>

          {errorMessage && (
            <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Order Details View */}
        {orderData && (
          <div className="space-y-8 animate-fadeIn">
            {/* Status Summary Banner */}
            <div className="bg-white rounded-2xl border border-rose-light shadow-sm p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-rose-light/50">
                <div>
                  <div className="text-xs uppercase tracking-widest text-deep-rose/70 font-semibold">
                    Order Details
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-burgundy mt-0.5">
                    #{orderData.orderNumber}
                  </h2>
                  <p className="text-xs text-ink/70 mt-1 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-deep-rose" />
                    Placed on {new Date(orderData.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase ${
                      orderData.status === 'DELIVERED'
                        ? 'bg-green-100 text-green-800'
                        : orderData.status === 'CANCELLED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-blush text-burgundy border border-rose-gold/40'
                    }`}
                  >
                    Status: {orderData.status}
                  </span>
                </div>
              </div>

              {/* Visual Pipeline (If not cancelled) */}
              {orderData.status !== 'CANCELLED' ? (
                <div className="py-8">
                  <div className="relative">
                    {/* Connecting Line */}
                    <div className="hidden sm:block absolute top-5 left-8 right-8 h-1 bg-rose-light -z-0">
                      <div
                        className="h-full bg-burgundy transition-all duration-700"
                        style={{
                          width: `${Math.max(0, (currentStepIndex / (STATUS_STEPS.length - 1)) * 100)}%`,
                        }}
                      />
                    </div>

                    {/* Step Nodes */}
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-2 relative z-10">
                      {STATUS_STEPS.map((step, idx) => {
                        const isDone = currentStepIndex >= idx;
                        const isCurrent = currentStepIndex === idx;

                        return (
                          <div key={step.key} className="flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-colors flex-shrink-0 ${
                                isDone
                                  ? 'bg-burgundy text-white shadow-md'
                                  : 'bg-white border-2 border-rose-light text-deep-rose/50'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-5 h-5 text-white" />
                              ) : (
                                idx + 1
                              )}
                            </div>
                            <div>
                              <div
                                className={`text-xs font-bold ${
                                  isCurrent
                                    ? 'text-burgundy'
                                    : isDone
                                    ? 'text-ink'
                                    : 'text-ink/40'
                                }`}
                              >
                                {step.label}
                              </div>
                              <div className="text-[10px] text-deep-rose/60 hidden sm:block">
                                {step.desc}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-red-700 bg-red-50 rounded-xl my-4">
                  <p className="text-sm font-semibold">This order has been cancelled.</p>
                  <p className="text-xs text-red-600 mt-1">
                    Please contact boutique concierge for assistance.
                  </p>
                </div>
              )}

              {/* Courier Tracking Dispatch Card (If Shipped) */}
              {orderData.trackingNumber && (
                <div className="mt-6 p-4 rounded-xl bg-blush/30 border border-rose-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Truck className="w-6 h-6 text-burgundy flex-shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-burgundy">
                        Dispatched via {orderData.courierName || 'Express Boutique Logistics'}
                      </h4>
                      <p className="text-xs text-ink/70">
                        AWB / Tracking Number: <strong className="font-mono text-ink">{orderData.trackingNumber}</strong>
                      </p>
                    </div>
                  </div>
                  {orderData.trackingUrl && (
                    <a
                      href={orderData.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold transition-colors"
                    >
                      Courier Portal <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Items & Shipping Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              {/* Ordered Items List (7 cols) */}
              <div className="md:col-span-7 bg-white rounded-2xl border border-rose-light shadow-sm p-6 space-y-4">
                <h3 className="font-serif text-base font-bold text-burgundy border-b border-rose-light/50 pb-3">
                  Ensemble Items ({orderData.items?.length || 0})
                </h3>
                <div className="divide-y divide-rose-light/40 space-y-3">
                  {orderData.items?.map((item) => (
                    <div key={item.id} className="pt-3 first:pt-0 flex gap-4 items-center">
                      <div className="relative w-16 h-20 rounded-lg overflow-hidden bg-blush/30 flex-shrink-0 border border-rose-light">
                        <Image
                          src={item.productImage || '/logo/logo.png'}
                          alt={item.productTitle}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-burgundy line-clamp-1">
                          {item.productTitle}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-deep-rose/80 mt-0.5">
                          <span>Size: <strong>{item.sizeName}</strong></span>
                          {item.colorName && <span>· Color: <strong>{item.colorName}</strong></span>}
                        </div>
                        <div className="text-xs text-ink/70 mt-1">
                          Qty: {item.quantity} × {formatINR(item.unitPrice)}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs sm:text-sm font-bold text-burgundy">
                          {formatINR(item.totalPrice)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Address & Totals (5 cols) */}
              <div className="md:col-span-5 space-y-6">
                <div className="bg-white rounded-2xl border border-rose-light shadow-sm p-6 space-y-3">
                  <h3 className="font-serif text-base font-bold text-burgundy border-b border-rose-light/50 pb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-burgundy" /> Delivery Destination
                  </h3>
                  <div className="text-xs text-ink/80 space-y-1">
                    <p className="font-bold text-burgundy">{orderData.customerName}</p>
                    <p>{orderData.shippingAddress}</p>
                    <p>{orderData.city}, {orderData.state} - {orderData.pincode}</p>
                    <p className="text-deep-rose font-medium mt-1">Phone: +91 {orderData.customerPhone}</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-rose-light shadow-sm p-6 space-y-2.5 text-xs">
                  <h3 className="font-serif text-base font-bold text-burgundy border-b border-rose-light/50 pb-2">
                    Payment & Totals
                  </h3>
                  <div className="flex justify-between text-ink/80">
                    <span>Subtotal</span>
                    <span className="font-semibold">{formatINR(orderData.subtotal)}</span>
                  </div>
                  {orderData.discount > 0 && (
                    <div className="flex justify-between text-green-700 font-semibold">
                      <span>Discount</span>
                      <span>- {formatINR(orderData.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-ink/80">
                    <span>Delivery Charge</span>
                    <span className="font-semibold">
                      {orderData.deliveryCharge === 0 ? 'FREE' : formatINR(orderData.deliveryCharge)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-rose-light text-burgundy">
                    <span className="font-serif font-bold text-sm">Total Amount</span>
                    <span className="font-serif font-bold text-lg">{formatINR(orderData.totalAmount)}</span>
                  </div>
                  <div className="text-[11px] text-deep-rose/70 pt-1">
                    Mode: Cash on Delivery / Post-Confirmation
                  </div>
                </div>

                {/* WhatsApp Concierge Help Button */}
                <a
                  href={`https://wa.me/919890146340?text=${encodeURIComponent(
                    `Hello Muskan Collection, I have a question regarding my order #${orderData.orderNumber}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-sm"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  Ask Concierge on WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}