'use client';

import { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  Package,
  Search,
  CheckCircle2,
  Truck,
  MapPin,
  ExternalLink,
  AlertCircle,
  Loader2,
  Calendar,
  MessageCircle,
  Clock,
} from 'lucide-react';
import { trackOrder } from '@/services/order.service';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

const STATUS_STEPS = [
  { key: 'NEW', label: 'Order Placed', desc: 'Awaiting confirmation' },
  { key: 'CONFIRMED', label: 'Confirmed', desc: 'Shipment booked' },
  { key: 'PROCESSING', label: 'Packing', desc: 'Quality check & packed' },
  { key: 'DISPATCHED', label: 'In Transit', desc: 'With courier partner' },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Received by customer' },
];

function TrackOrderContent() {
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
      toast.error('Please enter both Order Number / AWB and Mobile Number');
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
        err.message ||
          'No order found matching this reference and mobile number. Please check your details.'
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

  const currentStepIndex = orderData
    ? STATUS_STEPS.findIndex((s) => s.key === orderData.status)
    : -1;

  return (
    <div className="bg-[#fbf9f6] min-h-screen py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-8">
        {/* Heading */}
        <div className="text-center mb-10">
          <span className="cap text-[#b08d4f] block mb-2">Live Shipment Tracking</span>
          <h1 className="font-serif text-[clamp(28px,4vw,42px)] font-normal text-[var(--text-primary)]">
            Track Your Boutique Order
          </h1>
          <p className="text-sm text-[var(--text-muted)] font-light mt-2 max-w-md mx-auto">
            Enter your Order Number (e.g. MC-2026-000001) or AWB number alongside the mobile number used at checkout.
          </p>
        </div>

        {/* Tracking Search Box */}
        <div className="bg-white border border-[#ddd5c9] p-6 sm:p-8 mb-10">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-5">
              <label className="block cap text-xs text-[var(--text-muted)] mb-1.5">
                Order Number or AWB
              </label>
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="e.g. MC-2026-000001"
                required
                className="w-full px-4 py-2.5 text-sm uppercase tracking-wider border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <label className="block cap text-xs text-[var(--text-muted)] mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 9890146340"
                required
                className="w-full px-4 py-2.5 text-sm border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="atelier-btn w-full py-2.5 px-4"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    <span>Track</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {errorMessage && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Order Tracking Details */}
        {orderData && (
          <div className="space-y-8">
            {/* Pipeline Card */}
            <div className="bg-white border border-[#ddd5c9] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ddd5c9]">
                <div>
                  <span className="cap text-xs text-[var(--text-muted)]">Order Reference</span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[var(--text-primary)] mt-0.5">
                    #{orderData.orderNumber}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] font-light mt-1 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    Placed on{' '}
                    {new Date(orderData.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {orderData.shipmentStatus && (
                    <span className="px-3 py-1.5 border border-[#b08d4f] text-[var(--text-primary)] cap text-xs">
                      {orderData.shipmentStatus.replace(/_/g, ' ')}
                    </span>
                  )}
                  <span
                    className={`px-3.5 py-1.5 cap text-xs ${
                      orderData.status === 'DELIVERED'
                        ? 'bg-[#25a35a] text-white'
                        : orderData.status === 'CANCELLED'
                        ? 'bg-red-700 text-white'
                        : 'bg-[#1a1816] text-[#fbf9f6]'
                    }`}
                  >
                    {orderData.status}
                  </span>
                </div>
              </div>

              {/* 5-Stage Progress Bar */}
              {orderData.status !== 'CANCELLED' ? (
                <div className="py-8">
                  <div className="relative">
                    <div className="hidden sm:block absolute top-5 left-8 right-8 h-[2px] bg-[#ddd5c9] z-0">
                      <div
                        className="h-full bg-[#1a1816] transition-all duration-700"
                        style={{
                          width: `${Math.max(
                            0,
                            (Math.max(0, currentStepIndex) / (STATUS_STEPS.length - 1)) * 100
                          )}%`,
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-2 relative z-10">
                      {STATUS_STEPS.map((step, idx) => {
                        const isDone = currentStepIndex >= idx;
                        const isCurrent = currentStepIndex === idx;

                        return (
                          <div
                            key={step.key}
                            className="flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center"
                          >
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center text-xs transition-colors flex-shrink-0 ${
                                isDone
                                  ? 'bg-[#1a1816] text-[#fbf9f6]'
                                  : 'bg-[#fbf9f6] border border-[#ddd5c9] text-[var(--text-muted)]'
                              }`}
                            >
                              {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                            </div>
                            <div>
                              <div
                                className={`cap text-xs ${
                                  isCurrent || isDone ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                                }`}
                              >
                                {step.label}
                              </div>
                              <div className="text-xs text-[var(--text-muted)] font-light hidden sm:block mt-0.5">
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
                <div className="py-6 text-center text-red-700 bg-red-50 my-4 border border-red-200">
                  <p className="text-sm font-normal">This order has been cancelled.</p>
                  <p className="text-xs text-red-600 mt-1 font-light">
                    Please contact boutique concierge for assistance.
                  </p>
                </div>
              )}

              {/* Courier Partner & AWB Card */}
              {(orderData.trackingNumber || orderData.awbCode || orderData.courier) && (
                <div className="mt-4 p-4 bg-[#f1ece4]/60 border border-[#ddd5c9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <Truck className="w-6 h-6 text-[var(--text-primary)] stroke-[1.4] flex-shrink-0" />
                    <div className="space-y-0.5">
                      <h4 className="font-serif text-base text-[var(--text-primary)]">
                        Courier Partner: {orderData.courier || orderData.courierName || 'Express Logistics'}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)] font-light">
                        AWB / Tracking No:{' '}
                        <strong className="font-mono font-normal text-[var(--text-primary)]">
                          {orderData.awbCode || orderData.trackingNumber}
                        </strong>
                      </p>
                      {orderData.estimatedDelivery && orderData.status !== 'DELIVERED' && (
                        <p className="text-xs text-[#b08d4f]">
                          Estimated Delivery:{' '}
                          {new Date(orderData.estimatedDelivery).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                  {orderData.trackingUrl && (
                    <a
                      href={orderData.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="atelier-btn py-2.5 px-5 shrink-0"
                    >
                      <span>Courier Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}

              {/* Live Courier Scan & Webhook Activity Log */}
              {Array.isArray(orderData.statusHistory) && orderData.statusHistory.length > 0 && (
                <div className="mt-8 pt-6 border-t border-[#ddd5c9]">
                  <h3 className="cap text-xs text-[var(--text-primary)] mb-4 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#b08d4f]" />
                    <span>Shipment Activity &amp; Courier Scans</span>
                  </h3>
                  <div className="space-y-3 border-l border-[#ddd5c9] ml-2 pl-5">
                    {[...orderData.statusHistory].reverse().map((entry, idx) => (
                      <div key={entry.id || idx} className="relative">
                        <span
                          className={`absolute -left-[25px] top-1.5 w-2.5 h-2.5 rounded-full ${
                            idx === 0 ? 'bg-[#b08d4f]' : 'bg-[#ddd5c9]'
                          }`}
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="cap text-xs text-[var(--text-primary)]">
                            {(entry.eventCode || entry.status).replace(/_/g, ' ')}
                            {entry.location ? ` · ${entry.location}` : ''}
                          </span>
                          <span className="text-xs text-[var(--text-muted)] font-light">
                            {new Date(entry.createdAt).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        {entry.notes && (
                          <p className="text-xs text-[var(--text-muted)] font-light mt-0.5">{entry.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Items & Shipping Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              {/* Items (7 cols) */}
              <div className="md:col-span-7 bg-white border border-[#ddd5c9] p-6 space-y-4">
                <h3 className="font-serif text-xl font-normal text-[var(--text-primary)] border-b border-[#ddd5c9] pb-3">
                  Ensemble Items ({orderData.items?.length || 0})
                </h3>
                <div className="divide-y divide-[#ddd5c9]/60 space-y-3">
                  {orderData.items?.map((item) => (
                    <div key={item.id} className="pt-3 first:pt-0 flex gap-4 items-center">
                      <div className="relative w-16 aspect-[3/4] rounded-[6px] overflow-hidden bg-[#f1ece4] flex-shrink-0">
                        <Image
                          src={item.productImage || '/logo/brand-emblem.jpg'}
                          alt={item.productTitle || item.productName}
                          fill
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif text-base font-normal text-[var(--text-primary)] line-clamp-1">
                          {item.productTitle || item.productName}
                        </h4>
                        <div className="text-xs text-[var(--text-muted)] font-light mt-0.5">
                          Size: {item.sizeName}
                          {item.colorName ? ` · Color: ${item.colorName}` : ''}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] font-light mt-0.5">
                          Qty: {item.quantity} × {formatINR(item.unitPrice)}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm text-[var(--text-primary)]">
                          {formatINR(item.totalPrice || item.subtotal)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Destination & Totals (5 cols) */}
              <div className="md:col-span-5 space-y-6">
                <div className="bg-white border border-[#ddd5c9] p-6 space-y-3">
                  <h3 className="font-serif text-lg font-normal text-[var(--text-primary)] border-b border-[#ddd5c9] pb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4 stroke-[1.4]" /> Delivery Destination
                  </h3>
                  <div className="text-xs text-[var(--text-muted)] font-light space-y-1">
                    <p className="font-normal text-[var(--text-primary)]">{orderData.customerName}</p>
                    <p>{orderData.shippingAddress}</p>
                    <p>
                      {orderData.city}, {orderData.state} - {orderData.pincode}
                    </p>
                    <p className="text-[var(--text-primary)] pt-1">Phone: +91 {orderData.customerPhone}</p>
                  </div>
                </div>

                <div className="bg-white border border-[#ddd5c9] p-6 space-y-2.5 text-xs">
                  <h3 className="font-serif text-lg font-normal text-[var(--text-primary)] border-b border-[#ddd5c9] pb-2">
                    Payment &amp; Totals
                  </h3>
                  <div className="flex justify-between text-[var(--text-muted)]">
                    <span>Subtotal</span>
                    <span className="text-[var(--text-primary)]">{formatINR(orderData.subtotal)}</span>
                  </div>
                  {(orderData.discountAmount || orderData.discount) > 0 && (
                    <div className="flex justify-between text-[#25a35a]">
                      <span>Discount</span>
                      <span>- {formatINR(orderData.discountAmount ?? orderData.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[var(--text-muted)]">
                    <span>Delivery Charge</span>
                    <span className="text-[var(--text-primary)]">
                      {orderData.deliveryCharge === 0 ? 'FREE' : formatINR(orderData.deliveryCharge)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-[#ddd5c9] text-[var(--text-primary)]">
                    <span className="cap text-xs">Total Amount</span>
                    <span className="font-serif text-xl">
                      {formatINR(orderData.total ?? orderData.totalAmount)}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-muted)] font-light pt-1">
                    Payment: {orderData.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'} (
                    {orderData.paymentStatus || 'PENDING'})
                  </div>
                </div>

                {/* WhatsApp Help */}
                <a
                  href={`https://wa.me/919829356967?text=${encodeURIComponent(
                    `Hello Muskan Collection, I have a question regarding my order #${orderData.orderNumber}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#25a35a] hover:bg-[#1e8a4b] text-white cap text-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Ask Concierge on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fbf9f6] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--text-primary)]" />
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
