'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import {
  cancelAccountOrder,
  getAccountOrders,
} from '@/services/customer-account.service';
import DownloadInvoiceButton from '@/components/invoice/DownloadInvoiceButton';
import { useCartStore } from '@/store/cartStore';
import { formatINR } from '@/lib/utils';
import {
  CANCEL_REASONS,
  formatDateIN,
  getOrderDisplayStatus,
  resolveMediaUrl,
} from './accountUtils';
import { toast } from 'sonner';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

const TIMELINE_STEPS = [
  { key: 'NEW', label: 'Placed' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'PROCESSING', label: 'Packed' },
  { key: 'DISPATCHED', label: 'Shipped' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

const getTimelineIndex = (order) => {
  const ship = String(order?.shipmentStatus || '').toUpperCase();
  if (order?.status === 'DELIVERED') return 5;
  if (ship.includes('OUT_FOR_DELIVERY') || ship.includes('OUT FOR DELIVERY')) return 4;
  if (order?.status === 'DISPATCHED') return 3;
  if (order?.status === 'PROCESSING') return 2;
  if (order?.status === 'CONFIRMED') return 1;
  return 0;
};

export default function OrdersSection({ customer, onOrdersSynced }) {
  const [filter, setFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Cancel modal state
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelComment, setCancelComment] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Return/Exchange modal state
  const [returnTarget, setReturnTarget] = useState(null);

  const addItemToCart = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAccountOrders({
        filter,
        search: searchInput.trim(),
      });
      const list = data?.orders || [];
      setOrders(list);
      if (filter === 'all' && !searchInput.trim()) {
        onOrdersSynced?.(list);
      }
      if (selectedOrder) {
        const refreshed = list.find((o) => o.orderNumber === selectedOrder.orderNumber);
        if (refreshed) setSelectedOrder(refreshed);
      }
    } catch (err) {
      toast.error(err?.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, [filter, searchInput]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const openCancelModal = (order) => {
    setCancelTarget(order);
    setCancelReason('');
    setCancelComment('');
    setCancelError('');
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    setCancelError('');

    if (!cancelReason) {
      setCancelError('Please select a reason for cancellation.');
      return;
    }
    if (cancelReason === 'Other' && cancelComment.trim().length < 3) {
      setCancelError('Please describe your reason in the comment box.');
      return;
    }

    setCancelling(true);
    try {
      const res = await cancelAccountOrder(cancelTarget.orderNumber, {
        reason: cancelReason,
        comment: cancelComment.trim(),
      });
      toast.success('Order cancelled successfully.');
      const updated = res?.order;
      setCancelTarget(null);
      if (updated) {
        setOrders((prev) =>
          prev.map((o) => (o.orderNumber === updated.orderNumber ? updated : o))
        );
        if (selectedOrder?.orderNumber === updated.orderNumber) {
          setSelectedOrder(updated);
        }
      } else {
        await loadOrders();
      }
    } catch (err) {
      setCancelError(err?.message || 'Could not cancel this order.');
    } finally {
      setCancelling(false);
    }
  };

  const handleBuyAgain = (order) => {
    let addedCount = 0;
    for (const item of order.items || []) {
      addItemToCart({
        productId: item.productId || item.id,
        variantId: item.variantId || `${item.productSku}-${item.sizeName}`,
        name: item.productName,
        title: item.productName,
        sku: item.productSku,
        color: item.colorName || 'Classic',
        colorName: item.colorName || 'Classic',
        size: item.sizeName || 'Free Size',
        sizeName: item.sizeName || 'Free Size',
        price: Number(item.unitPrice) || 0,
        image: resolveMediaUrl(item.productImage),
        quantity: item.quantity || 1,
      });
      addedCount += 1;
    }
    if (addedCount > 0) {
      toast.success(`Added ${addedCount} item(s) from #${order.orderNumber} back to your bag.`);
      openCart();
    }
  };

  // =========================================================================
  // ORDER DETAILS VIEW
  // =========================================================================
  if (selectedOrder) {
    const statusMeta = getOrderDisplayStatus(selectedOrder);
    const activeIdx = getTimelineIndex(selectedOrder);
    const isCancelled = selectedOrder.status === 'CANCELLED';
    const isDelivered = selectedOrder.status === 'DELIVERED';

    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-[0_1px_3px_rgba(17,17,17,0.03)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--line)]">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--mute)] hover:text-[var(--ink)] transition-colors mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to My Orders</span>
              </button>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-serif text-2xl sm:text-3xl text-[var(--ink)]">
                  Order #{selectedOrder.orderNumber}
                </h2>
                <span
                  className={`px-3 py-1 rounded-full border text-xs font-medium uppercase tracking-[0.1em] ${statusMeta.badgeClass}`}
                >
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-xs text-[var(--mute)]">
                Placed on {formatDateIN(selectedOrder.createdAt)} ·{' '}
                {selectedOrder.items?.length || 0} item(s)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <DownloadInvoiceButton order={selectedOrder} showEmailAction />

              {selectedOrder.canCancel && (
                <button
                  type="button"
                  onClick={() => openCancelModal(selectedOrder)}
                  className="px-4 py-2 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-600 hover:text-white hover:border-rose-600 text-xs font-medium uppercase tracking-[0.12em] transition-colors"
                >
                  Cancel Order
                </button>
              )}

              {isDelivered && (
                <>
                  <button
                    type="button"
                    onClick={() => setReturnTarget(selectedOrder)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--line)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Return / Exchange</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBuyAgain(selectedOrder)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium hover:opacity-90 transition-opacity"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Buy Again</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Cancellation & Refund Status Banner */}
          {isCancelled && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-5 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <p className="font-medium text-rose-900">
                    Order Cancelled{' '}
                    {selectedOrder.cancellation?.cancelledAt
                      ? `on ${formatDateIN(selectedOrder.cancellation.cancelledAt)}`
                      : ''}
                  </p>
                  {selectedOrder.cancellation?.reason && (
                    <p className="text-rose-800">
                      <span className="font-medium">Reason:</span>{' '}
                      {selectedOrder.cancellation.reason}
                      {selectedOrder.cancellation.comment
                        ? ` — ${selectedOrder.cancellation.comment}`
                        : ''}
                    </p>
                  )}
                  <div className="pt-1 text-rose-900/90">
                    <span className="font-medium">Refund Status:</span>{' '}
                    {selectedOrder.cancellation?.refundStatus === 'INITIATED'
                      ? 'Initiated to original payment source (5–7 business days)'
                      : selectedOrder.cancellation?.refundStatus === 'COMPLETED'
                      ? 'Refund Completed'
                      : 'No charge collected (COD cancelled before dispatch)'}
                  </div>
                  {selectedOrder.cancellation?.refundNote && (
                    <p className="text-rose-700">{selectedOrder.cancellation.refundNote}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tracking Progress Bar */}
          {!isCancelled && (
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg2)]/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink)]">
                  <Truck className="w-4 h-4 text-[#B69A69]" />
                  Tracking Timeline
                </span>
                {selectedOrder.trackingNumber && (
                  <span className="text-xs text-[var(--mute)]">
                    {selectedOrder.courier || 'Express Courier'} · AWB:{' '}
                    <strong className="text-[var(--ink)]">{selectedOrder.trackingNumber}</strong>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 pt-1">
                {TIMELINE_STEPS.map((step, idx) => {
                  const done = idx <= activeIdx;
                  return (
                    <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
                      <div
                        className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                          done
                            ? 'bg-[var(--btn)] border-[var(--btn)] text-[var(--btnink)]'
                            : 'border-[var(--ink)]/30 bg-[var(--surface)] text-transparent'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                      <span
                        className={`text-xs leading-tight ${
                          done ? 'text-[var(--ink)] font-medium' : 'text-[var(--mute)]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {selectedOrder.trackingUrl && (
                <div className="pt-2">
                  <a
                    href={selectedOrder.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B69A69] hover:underline"
                  >
                    <span>Open Courier Live Tracking</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Items List */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[var(--mute)] font-medium">
              Ordered Pieces
            </h3>
            <div className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-[var(--bg2)]/40">
              {(selectedOrder.items || []).map((item) => {
                const imgSrc = resolveMediaUrl(item.productImage);
                return (
                  <div
                    key={item.id}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-20 rounded-lg overflow-hidden bg-[#EFEBE4] border border-[var(--line)] shrink-0">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={item.productName}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-[var(--mute)]">
                            Img
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-[var(--ink)]">{item.productName}</p>
                        <p className="text-xs text-[var(--mute)]">
                          Size: {item.sizeName} · Color: {item.colorName} · Qty: {item.quantity}
                        </p>
                        <p className="text-xs text-[var(--mute)]">
                          Unit Price: {formatINR(item.unitPrice)}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-medium text-[var(--ink)] shrink-0">
                      {formatINR(item.subtotal)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Address, Payment & Price Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-[var(--line)] p-4 space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[var(--mute)]">
                <MapPin className="w-3.5 h-3.5 text-[#B69A69]" />
                Delivery Address
              </span>
              <p className="text-sm font-medium text-[var(--ink)]">{selectedOrder.customerName}</p>
              <p className="text-xs text-[var(--ink)]/85 leading-relaxed">
                {selectedOrder.shippingAddress}
                <br />
                {selectedOrder.city}, {selectedOrder.state} — {selectedOrder.pincode}
                <br />
                +91 {selectedOrder.customerPhone}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--line)] p-4 space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[var(--mute)]">
                <CreditCard className="w-3.5 h-3.5 text-[#B69A69]" />
                Payment Info
              </span>
              <p className="text-sm font-medium text-[var(--ink)]">
                {selectedOrder.paymentMethod === 'COD' ? 'Cash on Delivery (COD)' : 'Online Payment'}
              </p>
              <p className="text-xs text-[var(--mute)]">
                Status:{' '}
                <strong className="text-[var(--ink)]">
                  {selectedOrder.paymentStatus || 'PENDING'}
                </strong>
              </p>
              {selectedOrder.couponCode && (
                <p className="text-xs text-emerald-700">
                  Coupon Applied: {selectedOrder.couponCode}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[var(--line)] p-4 space-y-2 text-xs">
              <span className="block text-xs uppercase tracking-[0.14em] text-[var(--mute)] pb-1">
                Price Breakdown
              </span>
              <div className="flex justify-between text-[var(--mute)]">
                <span>Subtotal</span>
                <span className="text-[var(--ink)]">{formatINR(selectedOrder.subtotal)}</span>
              </div>
              {selectedOrder.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatINR(selectedOrder.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--mute)]">
                <span>Delivery</span>
                <span className="text-[var(--ink)]">
                  {selectedOrder.deliveryCharge > 0
                    ? formatINR(selectedOrder.deliveryCharge)
                    : 'Free'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--line)] text-sm font-medium text-[var(--ink)]">
                <span>Grand Total</span>
                <span>{formatINR(selectedOrder.total)}</span>
              </div>
            </div>
          </div>

          {/* Activity Log */}
          {selectedOrder.statusHistory?.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs uppercase tracking-[0.16em] text-[var(--mute)] font-medium">
                Order Updates
              </h3>
              <div className="space-y-2.5 border-l-2 border-[var(--line)] pl-4 ml-1">
                {selectedOrder.statusHistory.map((ev) => (
                  <div key={ev.id} className="text-xs">
                    <p className="font-medium text-[var(--ink)]">
                      {ev.status} · {formatDateIN(ev.createdAt)}
                    </p>
                    {ev.notes && <p className="text-[var(--mute)] mt-0.5">{ev.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // ORDERS LIST VIEW
  // =========================================================================
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-[0_1px_3px_rgba(17,17,17,0.03)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--line)]">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[#B69A69] font-medium">
              Order History
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[var(--ink)] mt-0.5">
              My Orders
            </h2>
          </div>

          {/* Search by Order ID */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[var(--mute)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by Order ID..."
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] pl-10 pr-8 py-2 text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--mute)] hover:text-[var(--ink)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-5 pb-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                filter === tab.id
                  ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)]'
                  : 'border-[var(--line)] text-[var(--mute)] hover:text-[var(--ink)] hover:border-[var(--ink)]/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List Content */}
        {loading ? (
          <div className="space-y-4 pt-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-40 rounded-xl border border-[var(--line)] bg-[var(--bg2)] animate-pulse"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg2)] border border-[var(--line)] flex items-center justify-center text-[var(--text-primary)]">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl text-[var(--ink)]">
                {searchInput || filter !== 'all'
                  ? 'No matching orders found'
                  : 'No orders placed yet'}
              </h3>
              <p className="text-xs text-[var(--mute)] mt-1 max-w-sm mx-auto">
                {searchInput || filter !== 'all'
                  ? 'Try clearing your search or switching order status tabs.'
                  : 'Discover our latest bridal and festive sarees crafted in Bhilwara.'}
              </p>
            </div>
            <Link
              href="/new-arrivals"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs uppercase tracking-[0.14em] hover:opacity-90 transition-opacity"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4 pt-4">
            {orders.map((order) => {
              const statusMeta = getOrderDisplayStatus(order);
              const isDelivered = order.status === 'DELIVERED';
              const isCancelled = order.status === 'CANCELLED';

              return (
                <div
                  key={order.id}
                  className="rounded-xl border border-[var(--line)] bg-[var(--bg2)]/45 p-5 space-y-4 hover:border-[var(--ink)]/35 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--line)]">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-semibold text-[var(--ink)]">
                          Order #{order.orderNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--line)] text-xs uppercase tracking-[0.1em] text-[var(--mute)]">
                          {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Prepaid'}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--mute)]">
                        Placed on {formatDateIN(order.createdAt)} · Total{' '}
                        <strong className="text-[var(--ink)]">{formatINR(order.total)}</strong>
                      </p>
                    </div>

                    <span
                      className={`px-3.5 py-1 rounded-full border text-xs font-medium uppercase tracking-[0.1em] ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  {/* Product Items */}
                  <div className="space-y-3">
                    {(order.items || []).map((item) => {
                      const imgSrc = resolveMediaUrl(item.productImage);
                      return (
                        <div key={item.id} className="flex items-center gap-3.5">
                          <div className="w-14 h-16 rounded-lg overflow-hidden bg-[#EFEBE4] border border-[var(--line)] shrink-0">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={item.productName}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-[var(--mute)]">
                                Img
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[var(--ink)] truncate">
                              {item.productName}
                            </p>
                            <p className="text-xs text-[var(--mute)]">
                              Size {item.sizeName} · {item.colorName} · Qty {item.quantity}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-[var(--ink)] shrink-0">
                            {formatINR(item.unitPrice)}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {isCancelled && order.cancellation && (
                    <div className="rounded-lg bg-rose-50/90 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800">
                      <span className="font-medium">Cancelled:</span> {order.cancellation.reason}
                      {order.cancellation.refundStatus === 'INITIATED' &&
                        ' · Refund initiated to original source'}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="px-4 py-2 rounded-lg border border-[var(--ink)]/25 bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] transition-colors"
                    >
                      View Details
                    </button>

                    <DownloadInvoiceButton order={order} />

                    {order.canCancel && (
                      <button
                        type="button"
                        onClick={() => openCancelModal(order)}
                        className="px-4 py-2 rounded-lg border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-colors"
                      >
                        Cancel Order
                      </button>
                    )}

                    {isDelivered && (
                      <>
                        <button
                          type="button"
                          onClick={() => setReturnTarget(order)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Return / Exchange</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBuyAgain(order)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium hover:opacity-90 transition-opacity"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Buy Again</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancel Order Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <div>
                <h3 className="font-serif text-xl text-[var(--ink)]">
                  Cancel Order #{cancelTarget.orderNumber}
                </h3>
                <p className="text-xs text-[var(--mute)] mt-0.5">
                  Please let us know why you are cancelling this order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="p-1.5 rounded-full hover:bg-[var(--bg2)] text-[var(--mute)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCancel} className="space-y-4">
              {cancelError && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{cancelError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1.5">
                  Cancellation Reason *
                </label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                >
                  <option value="">Select a reason</option>
                  {CANCEL_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1.5">
                  Additional Comments {cancelReason === 'Other' ? '*' : '(Optional)'}
                </label>
                <textarea
                  rows={3}
                  value={cancelComment}
                  onChange={(e) => setCancelComment(e.target.value)}
                  placeholder={
                    cancelReason === 'Other'
                      ? 'Please tell us more about why you want to cancel...'
                      : 'Any extra note for our concierge team...'
                  }
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  className="px-4 py-2 rounded-lg border border-[var(--line)] text-xs text-[var(--mute)] hover:text-[var(--ink)]"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 disabled:opacity-60"
                >
                  {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Cancellation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return / Exchange Concierge Modal */}
      {returnTarget && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <h3 className="font-serif text-xl text-[var(--ink)]">
                Return / Exchange Assistance
              </h3>
              <button
                type="button"
                onClick={() => setReturnTarget(null)}
                className="p-1.5 rounded-full hover:bg-[var(--bg2)] text-[var(--mute)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[var(--mute)] leading-relaxed">
              Need a size exchange or return for Order{' '}
              <strong className="text-[var(--ink)]">#{returnTarget.orderNumber}</strong>? Our
              Bhilwara boutique concierge arranges complimentary pickup within 7 days of delivery.
              {returnTarget.paymentMethod === 'COD' &&
                ' Please ensure your Refund Account is saved under the Refund Account tab for COD refunds.'}
            </p>
            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setReturnTarget(null)}
                className="px-4 py-2 rounded-lg border border-[var(--line)] text-xs text-[var(--mute)]"
              >
                Close
              </button>
              <Link
                href={`/contact?orderNumber=${encodeURIComponent(returnTarget.orderNumber)}`}
                className="px-5 py-2 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium"
              >
                Submit Request
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
