'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  MessageCircle,
  Eye,
  ShoppingBag,
  MapPin,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  DollarSign,
} from 'lucide-react';
import { getAdminCustomers, getAdminCustomerById } from '@/services/admin.service';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Customer Detail Drawer
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [customerDetail, setCustomerDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminCustomers({
        page,
        limit: 10,
        search: search.trim() || undefined,
      });
      setCustomers(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 10, totalPages: 1 });
    } catch (err) {
      console.error('Failed to load customers:', err);
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const openCustomerDetail = async (id) => {
    setSelectedCustomerId(id);
    setLoadingDetail(true);
    try {
      const data = await getAdminCustomerById(id);
      setCustomerDetail(data);
    } catch (err) {
      toast.error('Failed to load customer profile');
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
            Customer Directory ({meta.total})
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Profiles, lifetime spend, order history, and direct WhatsApp concierge access.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-rose-light shadow-sm">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Customer Name, Phone, Email, or City..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
          />
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-rose-light shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 text-burgundy animate-spin mx-auto mb-3" />
            <p className="text-xs text-[var(--text-secondary)] font-medium">Fetching customer records...</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
            <h3 className="font-serif text-base font-bold text-burgundy mb-1">No customers found</h3>
            <p className="text-xs text-[var(--text-secondary)]">No customer records match your query.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-blush/30 border-b border-rose-light text-[var(--text-secondary)] uppercase font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Mobile (WhatsApp)</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Orders</th>
                  <th className="py-3 px-4">Lifetime Spend</th>
                  <th className="py-3 px-4">Last Order</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-light/40">
                {customers.map((c) => {
                  const cleanPhone = c.phone.replace(/[^0-9]/g, '');
                  const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                    `Hello ${c.name || 'valued customer'}! This is Piyush Jethani from Muskan Collection.`
                  )}`;

                  return (
                    <tr key={c.id} className="hover:bg-blush/20 transition-colors">
                      <td className="py-3 px-4 font-bold text-ink">
                        {c.name || 'Guest Customer'}
                      </td>
                      <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                        +91 {c.phone}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">
                        {c.city ? `${c.city}, ${c.state || ''}` : '—'}
                      </td>
                      <td className="py-3 px-4 font-bold text-burgundy">
                        {c.totalOrders} {c.totalOrders === 1 ? 'order' : 'orders'}
                      </td>
                      <td className="py-3 px-4 font-bold text-emerald-800">
                        {formatINR(c.totalSpend)}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-muted)]">
                        {c.lastOrderDate
                          ? new Date(c.lastOrderDate).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'Never'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Chat on WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4 fill-emerald-600 text-white" />
                          </a>

                          <button
                            onClick={() => openCustomerDetail(c.id)}
                            className="px-3 py-1.5 rounded-lg bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold flex items-center gap-1 shadow-xs transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" /> Profile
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
            <span className="text-[var(--text-secondary)]">
              Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> ({meta.total} customers)
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-rose-light bg-white disabled:opacity-40 text-[var(--text-secondary)] hover:bg-rose-light"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage(Math.min(meta.totalPages, page + 1))}
                disabled={page === meta.totalPages}
                className="p-1.5 rounded-lg border border-rose-light bg-white disabled:opacity-40 text-[var(--text-secondary)] hover:bg-rose-light"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Customer Profile Drawer */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-ink/60 backdrop-blur-sm">
          <div className="bg-white h-full w-full max-w-xl shadow-2xl flex flex-col overflow-hidden animate-slideLeft">
            <div className="flex items-center justify-between p-5 border-b border-rose-light bg-blush/20">
              <div>
                <h3 className="font-serif text-lg font-bold text-burgundy">
                  {customerDetail?.name || 'Customer Profile'}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">+91 {customerDetail?.phone}</p>
              </div>

              <button
                onClick={() => setSelectedCustomerId(null)}
                className="p-2 rounded-full hover:bg-rose-light text-[var(--text-secondary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetail || !customerDetail ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-burgundy animate-spin" />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Metrics Pill */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-blush/30 border border-rose-light text-center">
                    <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                      Lifetime Spend
                    </span>
                    <span className="font-serif text-xl font-bold text-burgundy mt-1 block">
                      {formatINR(customerDetail.totalSpend)}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-blush/30 border border-rose-light text-center">
                    <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                      Orders Placed
                    </span>
                    <span className="font-serif text-xl font-bold text-burgundy mt-1 block">
                      {customerDetail.orders?.length || 0}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="bg-white p-4 rounded-xl border border-rose-light space-y-2 text-xs">
                  <h4 className="font-serif font-bold text-burgundy text-sm">Delivery Information</h4>
                  <p><strong className="text-[var(--text-secondary)]">Address:</strong> {customerDetail.address || '—'}</p>
                  <p><strong className="text-[var(--text-secondary)]">City/State:</strong> {customerDetail.city}, {customerDetail.state} - {customerDetail.pincode}</p>
                  {customerDetail.email && <p><strong className="text-[var(--text-secondary)]">Email:</strong> {customerDetail.email}</p>}
                </div>

                {/* Orders History */}
                <div className="space-y-3">
                  <h4 className="font-serif font-bold text-burgundy text-sm">Order History</h4>
                  <div className="space-y-2">
                    {customerDetail.orders?.map((ord) => (
                      <div key={ord.id} className="p-3 rounded-xl border border-rose-light/70 bg-blush/10 text-xs flex items-center justify-between">
                        <div>
                          <span className="font-mono font-bold text-burgundy">#{ord.orderNumber}</span>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })} · {ord.items?.length || 0} items
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-ink block">{formatINR(ord.total)}</span>
                          <span className="text-xs font-bold uppercase text-burgundy">{ord.status}</span>
                        </div>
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