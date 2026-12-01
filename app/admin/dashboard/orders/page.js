'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShoppingCart,
  Search,
  Filter,
  Eye,
  MessageCircle,
  Truck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Save,
  Package,
} from 'lucide-react';
import {
  getAdminOrders,
  getAdminOrderById,
  updateOrderStatus,
  updateOrderTracking,
  updateOrderNotes,
  createAdminOrderShipment,
  simulateAdminCourierWebhook,
} from '@/services/admin.service';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

const STATUS_OPTIONS = ['ALL', 'NEW', 'CONFIRMED', 'PROCESSING', 'DISPATCHED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filter state
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Detail Drawer state
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [orderDetail, setOrderDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Status & Tracking edit state
  const [nextStatus, setNextStatus] = useState('');
  const [statusNotes, setStatusNotes] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [courier, setCourier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [isUpdatingTracking, setIsUpdatingTracking] = useState(false);

  const [internalNotes, setInternalNotes] = useState('');
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminOrders({
        page,
        limit: 10,
        status: status === 'ALL' ? undefined : status,
        search: search.trim() || undefined,
      });

      setOrders(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 10, totalPages: 1 });
    } catch (err) {
      console.error('Failed to load orders:', err);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrderDetail = async (id) => {
    setSelectedOrderId(id);
    setLoadingDetail(true);
    try {
      const data = await getAdminOrderById(id);
      setOrderDetail(data);
      setNextStatus(data.status);
      setCourier(data.courier || '');
      setTrackingNumber(data.trackingNumber || '');
      setTrackingUrl(data.trackingUrl || '');
      setInternalNotes(data.internalNotes || '');
    } catch (err) {
      toast.error('Could not load order details');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrderId || !nextStatus) return;

    setIsUpdatingStatus(true);
    try {
      await updateOrderStatus(selectedOrderId, nextStatus, statusNotes);
      toast.success(`Order status updated to ${nextStatus}`);
      setStatusNotes('');
      openOrderDetail(selectedOrderId);
      loadOrders();
    } catch (err) {
      toast.error(err.message || 'Failed to update order status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleUpdateTracking = async () => {
    if (!selectedOrderId) return;

    setIsUpdatingTracking(true);
    try {
      await updateOrderTracking(selectedOrderId, {
        courier,
        trackingNumber,
        trackingUrl,
      });
      toast.success('Courier tracking details updated!');
      openOrderDetail(selectedOrderId);
      loadOrders();
    } catch (err) {
      toast.error(err.message || 'Failed to update tracking');
    } finally {
      setIsUpdatingTracking(false);
    }
  };

  const handleAutoBookShipment = async () => {
    if (!selectedOrderId) return;
    setIsUpdatingTracking(true);
    try {
      const res = await createAdminOrderShipment(selectedOrderId, false);
      toast.success(`Shipment booked via ${res.courier} (AWB: ${res.awbCode})`);
      openOrderDetail(selectedOrderId);
      loadOrders();
    } catch (err) {
      toast.error(err.message || 'Could not auto-book courier shipment');
    } finally {
      setIsUpdatingTracking(false);
    }
  };

  const handleSimulateWebhook = async (scanStatus) => {
    if (!selectedOrderId) return;
    setIsUpdatingTracking(true);
    try {
      await simulateAdminCourierWebhook(selectedOrderId, { status: scanStatus });
      toast.success(`Webhook scan "${scanStatus.replace(/_/g, ' ')}" applied`);
      openOrderDetail(selectedOrderId);
      loadOrders();
    } catch (err) {
      toast.error(err.message || 'Failed to apply courier scan event');
    } finally {
      setIsUpdatingTracking(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedOrderId) return;

    setIsSavingNotes(true);
    try {
      await updateOrderNotes(selectedOrderId, internalNotes);
      toast.success('Internal staff notes saved');
      openOrderDetail(selectedOrderId);
    } catch (err) {
      toast.error('Failed to save notes');
    } finally {
      setIsSavingNotes(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
            Boutique Orders ({meta.total})
          </h1>
          <p className="text-xs sm:text-sm text-ink/70 mt-0.5">
            Manage phone confirmations, sizing verifications, and express courier shipments.
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-rose-light shadow-sm space-y-4">
        {/* Status Filters */}
        <div className="flex overflow-x-auto gap-2 pb-1">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatus(st);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                status === st
                  ? 'bg-burgundy text-white shadow-xs'
                  : 'bg-blush/30 text-deep-rose hover:bg-blush'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Order #, Customer Name, or Phone..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
          />
          <Search className="w-4 h-4 text-deep-rose/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-rose-light shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 text-burgundy animate-spin mx-auto mb-3" />
            <p className="text-xs text-deep-rose font-medium">Fetching boutique orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingCart className="w-12 h-12 text-deep-rose/40 mx-auto mb-3" />
            <h3 className="font-serif text-base font-bold text-burgundy mb-1">No orders found</h3>
            <p className="text-xs text-ink/70">No orders match the selected criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-blush/30 border-b border-rose-light text-deep-rose/80 uppercase font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-light/40">
                {orders.map((order) => {
                  const cleanPhone = order.customerPhone.replace(/[^0-9]/g, '');
                  const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                    `Hello ${order.customerName}! This is Piyush Jethani from Muskan Collection regarding your order #${order.orderNumber}.`
                  )}`;

                  return (
                    <tr key={order.id} className="hover:bg-blush/20 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-burgundy">
                        #{order.orderNumber}
                      </td>
                      <td className="py-3 px-4 text-deep-rose/70">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-ink">{order.customerName}</div>
                        <div className="text-[11px] text-deep-rose/70">+91 {order.customerPhone}</div>
                      </td>
                      <td className="py-3 px-4 text-ink/80">
                        {order.city}, {order.state}
                      </td>
                      <td className="py-3 px-4 font-bold text-burgundy">
                        {formatINR(order.total)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            order.status === 'DELIVERED'
                              ? 'bg-green-100 text-green-800'
                              : order.status === 'CONFIRMED'
                              ? 'bg-blue-100 text-blue-800'
                              : order.status === 'DISPATCHED'
                              ? 'bg-amber-100 text-amber-800'
                              : order.status === 'CANCELLED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-blush text-burgundy border border-rose-gold/40'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Chat with Customer on WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4 fill-emerald-600 text-white" />
                          </a>

                          <button
                            onClick={() => openOrderDetail(order.id)}
                            className="px-3 py-1.5 rounded-lg bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold flex items-center gap-1 shadow-xs transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" /> Manage
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-rose-light bg-blush/10 text-xs">
            <span className="text-deep-rose/80">
              Showing page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> ({meta.total} orders)
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-rose-light bg-white disabled:opacity-40 text-deep-rose hover:bg-rose-light"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage(Math.min(meta.totalPages, page + 1))}
                disabled={page === meta.totalPages}
                className="p-1.5 rounded-lg border border-rose-light bg-white disabled:opacity-40 text-deep-rose hover:bg-rose-light"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail & Management Modal */}
      {selectedOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-ink/60 backdrop-blur-sm">
          <div className="bg-white h-full w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden animate-slideLeft">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-rose-light bg-blush/20">
              <div>
                <h3 className="font-serif text-lg font-bold text-burgundy">
                  Order #{orderDetail?.orderNumber || '...'}
                </h3>
                <p className="text-xs text-deep-rose/70">
                  Placed on {orderDetail?.createdAt ? new Date(orderDetail.createdAt).toLocaleString('en-IN') : ''}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrderId(null)}
                className="p-2 rounded-full hover:bg-rose-light text-deep-rose transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            {loadingDetail || !orderDetail ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-burgundy animate-spin" />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Customer Contact & Delivery Info */}
                <div className="bg-blush/20 p-4 rounded-2xl border border-rose-light space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-serif text-sm font-bold text-burgundy flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-burgundy" /> Customer & Delivery Address
                    </h4>
                    <a
                      href={`https://wa.me/91${orderDetail.customerPhone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Customer
                    </a>
                  </div>
                  <div className="text-xs text-ink/80 space-y-0.5">
                    <p className="font-bold text-ink">{orderDetail.customerName} (+91 {orderDetail.customerPhone})</p>
                    <p>{orderDetail.shippingAddress}</p>
                    <p>{orderDetail.city}, {orderDetail.state} - {orderDetail.pincode}</p>
                    {orderDetail.customerEmail && <p className="text-deep-rose">Email: {orderDetail.customerEmail}</p>}
                    {orderDetail.notes && (
                      <p className="text-burgundy font-medium mt-1">Customer Notes: &ldquo;{orderDetail.notes}&rdquo;</p>
                    )}
                  </div>
                </div>

                {/* Items Ordered */}
                <div className="space-y-3">
                  <h4 className="font-serif text-sm font-bold text-burgundy">
                    Ensemble Items ({orderDetail.items.length})
                  </h4>
                  <div className="border border-rose-light rounded-xl divide-y divide-rose-light/40 overflow-hidden">
                    {orderDetail.items.map((item) => (
                      <div key={item.id} className="p-3 flex items-center gap-3">
                        <div className="relative w-12 h-16 rounded-md overflow-hidden bg-blush/30 border border-rose-light flex-shrink-0">
                          <Image
                            src={item.productImage || '/logo/logo.png'}
                            alt={item.productName}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="text-xs font-bold text-burgundy truncate">{item.productName}</h5>
                          <p className="text-[11px] text-deep-rose/70 font-mono">SKU: {item.productSku}</p>
                          <p className="text-[11px] text-ink/70">
                            Size: <strong>{item.sizeName}</strong> {item.colorName ? `· Color: ${item.colorName}` : ''}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-ink">{formatINR(item.subtotal)}</div>
                          <div className="text-[10px] text-deep-rose/60">Qty: {item.quantity}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="bg-white p-4 rounded-xl border border-rose-light space-y-1.5 text-xs">
                  <div className="flex justify-between text-ink/80">
                    <span>Subtotal</span>
                    <span>{formatINR(orderDetail.subtotal)}</span>
                  </div>
                  {orderDetail.discountAmount > 0 && (
                    <div className="flex justify-between text-green-700 font-semibold">
                      <span>Discount ({orderDetail.couponCode || 'Coupon'})</span>
                      <span>-{formatINR(orderDetail.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-ink/80">
                    <span>Delivery Charges</span>
                    <span>{orderDetail.deliveryCharge === 0 ? 'FREE' : formatINR(orderDetail.deliveryCharge)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-burgundy pt-2 border-t border-rose-light/50">
                    <span>Total Amount</span>
                    <span>{formatINR(orderDetail.total)}</span>
                  </div>
                </div>

                {/* Status Transition Control */}
                <div className="p-4 rounded-xl border border-rose-light bg-white space-y-3">
                  <h4 className="font-serif text-sm font-bold text-burgundy">
                    Update Order Status
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="px-3 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:outline-none font-bold text-burgundy"
                    >
                      <option value="NEW">NEW (Awaiting Call)</option>
                      <option value="CONFIRMED">CONFIRMED (Measurements Verified)</option>
                      <option value="PROCESSING">PROCESSING (Tailoring & Packing)</option>
                      <option value="DISPATCHED">DISPATCHED (Shipped via Courier)</option>
                      <option value="DELIVERED">DELIVERED (Completed)</option>
                      <option value="CANCELLED">CANCELLED (Restores Inventory)</option>
                    </select>

                    <input
                      type="text"
                      value={statusNotes}
                      onChange={(e) => setStatusNotes(e.target.value)}
                      placeholder="Status transition note (optional)..."
                      className="px-3 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={handleUpdateStatus}
                    disabled={isUpdatingStatus || nextStatus === orderDetail.status}
                    className="w-full py-2 px-4 rounded-xl bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/40 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    {isUpdatingStatus ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    <span>Apply Status Change</span>
                  </button>
                </div>

                {/* Courier Tracking Dispatch Form */}
                <div className="p-4 rounded-xl border border-rose-light bg-white space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h4 className="font-serif text-sm font-bold text-burgundy flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-burgundy" /> Courier Dispatch Information
                    </h4>
                    <button
                      type="button"
                      onClick={handleAutoBookShipment}
                      disabled={isUpdatingTracking}
                      className="px-3 py-1 rounded-lg bg-blush hover:bg-rose-light text-burgundy text-[11px] font-semibold transition-colors"
                    >
                      {orderDetail.awbCode ? 'Re-Sync Shipment' : 'Auto-Book Shipment'}
                    </button>
                  </div>

                  {orderDetail.awbCode && (
                    <div className="p-2.5 rounded-lg bg-blush/30 border border-rose-light text-[11px] flex flex-wrap items-center justify-between gap-2">
                      <span>
                        AWB: <strong className="font-mono text-ink">{orderDetail.awbCode}</strong> · Status:{' '}
                        <strong>{orderDetail.shipmentStatus || 'PICKUP_SCHEDULED'}</strong>
                      </span>
                      {orderDetail.estimatedDelivery && (
                        <span className="text-deep-rose">
                          ETA: {new Date(orderDetail.estimatedDelivery).toLocaleDateString('en-IN')}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={courier}
                      onChange={(e) => setCourier(e.target.value)}
                      placeholder="Courier Partner (e.g. Blue Dart, Delhivery)"
                      className="px-3 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="AWB / Tracking Number"
                      className="px-3 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:outline-none font-mono"
                    />
                  </div>
                  <input
                    type="text"
                    value={trackingUrl}
                    onChange={(e) => setTrackingUrl(e.target.value)}
                    placeholder="Courier Tracking URL (optional)"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:outline-none"
                  />
                  <button
                    onClick={handleUpdateTracking}
                    disabled={isUpdatingTracking}
                    className="w-full py-2 px-4 rounded-xl bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/40 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    {isUpdatingTracking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    <span>Save Tracking Details</span>
                  </button>

                  {/* Courier Webhook Scan Actions */}
                  <div className="pt-2 border-t border-rose-light/50">
                    <p className="text-[10px] uppercase tracking-wider text-deep-rose font-semibold mb-1.5">
                      Courier Webhook Scan Events
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={isUpdatingTracking}
                          onClick={() => handleSimulateWebhook(st)}
                          className="px-2.5 py-1 rounded border border-rose-light bg-offwhite hover:bg-burgundy hover:text-white text-[10px] font-medium transition-colors"
                        >
                          {st.replace(/_/g, ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Internal Boutique Staff Notes */}
                <div className="p-4 rounded-xl border border-rose-light bg-white space-y-2">
                  <h4 className="font-serif text-sm font-bold text-burgundy">
                    Internal Staff Notes (Private)
                  </h4>
                  <textarea
                    rows={2}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder="Private notes about customer preferences, custom measurements, etc."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:outline-none resize-none"
                  />
                  <button
                    onClick={handleSaveNotes}
                    disabled={isSavingNotes}
                    className="px-4 py-1.5 rounded-lg border border-rose-light bg-blush/30 hover:bg-blush text-burgundy text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    {isSavingNotes ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                    <span>Save Notes</span>
                  </button>
                </div>

                {/* Status History Timeline */}
                <div className="space-y-2 pt-2 border-t border-rose-light/50">
                  <h4 className="font-serif text-xs font-bold text-deep-rose uppercase tracking-wider">
                    Status History Timeline
                  </h4>
                  <div className="space-y-2">
                    {orderDetail.statusHistory?.map((hist) => (
                      <div key={hist.id} className="text-xs p-2.5 rounded-lg bg-blush/10 border border-rose-light/60 flex items-start justify-between">
                        <div>
                          <span className="font-bold text-burgundy">{hist.status}</span>
                          <p className="text-ink/70 text-[11px] mt-0.5">{hist.notes || 'Status updated.'}</p>
                          {hist.admin && (
                            <p className="text-[10px] text-deep-rose/60">Updated by: {hist.admin.name}</p>
                          )}
                        </div>
                        <span className="text-[10px] text-deep-rose/60">
                          {new Date(hist.createdAt).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}