'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  MessageSquare,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Phone,
  Mail,
  ExternalLink,
  ChevronRight,
  X,
  Trash2,
  RefreshCw,
  ShoppingBag,
  Send,
} from 'lucide-react';
import {
  getAdminEnquiries,
  updateEnquiryStatus,
  deleteEnquiry,
} from '@/services/admin.service';
import { toast } from 'sonner';

const STATUS_BADGES = {
  PENDING: { label: 'Pending', bg: 'bg-amber-100 text-amber-800 border-amber-300', icon: Clock },
  RESPONDED: { label: 'Responded', bg: 'bg-blue-100 text-blue-800 border-blue-300', icon: CheckCircle },
  CLOSED: { label: 'Closed', bg: 'bg-[var(--bg2)] text-[var(--text-secondary)] border-[var(--line)]', icon: CheckCircle },
};

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [notesInput, setNotesInput] = useState('');

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;
      const res = await getAdminEnquiries(params);
      setEnquiries(res.data?.enquiries || res.enquiries || []);
    } catch (err) {
      console.error('Failed to load enquiries:', err);
      toast.error('Failed to fetch customer enquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchEnquiries();
    }, 250);
    return () => clearTimeout(delay);
  }, [searchTerm, statusFilter]);

  const handleOpenDrawer = (item) => {
    setSelectedEnquiry(item);
    setNotesInput(item.internalNotes || '');
  };

  const handleStatusChange = async (newStatus) => {
    if (!selectedEnquiry) return;
    setActionLoading(true);
    try {
      await updateEnquiryStatus(selectedEnquiry.id, newStatus, notesInput);
      toast.success(`Enquiry marked as ${newStatus}`);
      setSelectedEnquiry((prev) => ({ ...prev, status: newStatus, internalNotes: notesInput }));
      fetchEnquiries();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update enquiry status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedEnquiry) return;
    setActionLoading(true);
    try {
      await updateEnquiryStatus(selectedEnquiry.id, selectedEnquiry.status, notesInput);
      toast.success('Internal notes saved');
      setSelectedEnquiry((prev) => ({ ...prev, internalNotes: notesInput }));
      fetchEnquiries();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save notes');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this enquiry? This action cannot be undone.')) return;
    try {
      await deleteEnquiry(id);
      toast.success('Enquiry deleted');
      if (selectedEnquiry?.id === id) setSelectedEnquiry(null);
      fetchEnquiries();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete enquiry');
    }
  };

  const pendingCount = enquiries.filter((e) => e.status === 'PENDING').length;
  const respondedCount = enquiries.filter((e) => e.status === 'RESPONDED').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-burgundy">
            Customer Enquiries
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Manage inquiries, custom bridal requests, and product questions.
          </p>
        </div>
        <button
          onClick={fetchEnquiries}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] border border-rose-light rounded-lg hover:bg-blush/40 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Metrics Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-rose-light/60 shadow-xs">
          <p className="text-xs text-[var(--text-muted)] font-medium">Total Enquiries</p>
          <p className="font-serif text-2xl font-bold text-ink mt-1">{enquiries.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs">
          <p className="text-xs text-amber-700 font-medium">Pending Action</p>
          <p className="font-serif text-2xl font-bold text-amber-700 mt-1">{pendingCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-blue-200 shadow-xs">
          <p className="text-xs text-blue-700 font-medium">Responded</p>
          <p className="font-serif text-2xl font-bold text-blue-700 mt-1">{respondedCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-rose-light/60 shadow-xs">
          <p className="text-xs text-[var(--text-muted)] font-medium">Product Inquiries</p>
          <p className="font-serif text-2xl font-bold text-[var(--text-secondary)] mt-1">
            {enquiries.filter((e) => e.productId).length}
          </p>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-rose-light shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by name, phone, or question..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
          />
        </div>

        {/* Status Tab Filters */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {['ALL', 'PENDING', 'RESPONDED', 'CLOSED'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-burgundy text-white shadow-xs'
                  : 'bg-[var(--bg2)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--text-muted)]">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-burgundy" />
            Loading customer enquiries...
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare className="w-10 h-10 mx-auto text-[var(--text-muted)] mb-3" />
            <h3 className="text-base font-semibold text-ink">No enquiries found</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Customer inquiries submitted via PDP or Contact page will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-offwhite border-b border-rose-light text-[var(--text-secondary)] font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Enquiry Subject / Message</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-light/50">
                {enquiries.map((item) => {
                  const badge = STATUS_BADGES[item.status] || STATUS_BADGES.PENDING;
                  const dateStr = new Date(item.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });

                  return (
                    <tr
                      key={item.id}
                      onClick={() => handleOpenDrawer(item)}
                      className="hover:bg-blush/20 cursor-pointer transition"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-ink">{item.name}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[var(--text-secondary)]">
                        <div>{item.phone}</div>
                        {item.email && <div className="text-xs text-[var(--text-muted)]">{item.email}</div>}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="line-clamp-2 text-[var(--text-secondary)]">{item.message}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        {item.product ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] bg-rose-light/40 px-2 py-0.5 rounded">
                            <ShoppingBag className="w-3 h-3" />
                            <span className="truncate max-w-[120px]">{item.product.name}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-[var(--text-muted)]">General</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${badge.bg}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-muted)] whitespace-nowrap">{dateStr}</td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <a
                            href={`https://wa.me/91${item.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                              `Hello ${item.name}, thank you for contacting Muskan Collection regarding your enquiry. How can we assist you today?`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded text-emerald-600 hover:bg-emerald-50 transition"
                            title="Chat on WhatsApp"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded text-[var(--text-muted)] hover:text-red-600 hover:bg-red-50 transition"
                            title="Delete enquiry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenDrawer(item)}
                            className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            <ChevronRight className="w-4 h-4" />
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
      </div>

      {/* Enquiry Detail Drawer */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="absolute inset-0 bg-ink/50 backdrop-blur-xs transition-opacity"
            onClick={() => setSelectedEnquiry(null)}
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl border-l border-rose-light flex flex-col">
              {/* Drawer Header */}
              <div className="p-4 bg-offwhite border-b border-rose-light flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-lg font-bold text-burgundy">Enquiry Details</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Received on {new Date(selectedEnquiry.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedEnquiry(null)}
                  className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Status bar */}
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5 uppercase tracking-wider">
                    Current Status
                  </label>
                  <div className="flex gap-2">
                    {['PENDING', 'RESPONDED', 'CLOSED'].map((st) => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(st)}
                        disabled={actionLoading}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition ${
                          selectedEnquiry.status === st
                            ? 'bg-burgundy text-white border-burgundy'
                            : 'bg-white text-[var(--text-secondary)] border-[var(--line)] hover:bg-[var(--surface-hover)]'
                        }`}
                      >
                        {st.charAt(0) + st.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Customer Information */}
                <div className="bg-blush/30 p-3.5 rounded-xl border border-rose-light space-y-2">
                  <h4 className="text-xs font-bold text-burgundy uppercase tracking-wider">
                    Customer Info
                  </h4>
                  <p className="text-sm font-semibold text-ink">{selectedEnquiry.name}</p>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Phone className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    <span>{selectedEnquiry.phone}</span>
                  </div>
                  {selectedEnquiry.email && (
                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <Mail className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                      <span>{selectedEnquiry.email}</span>
                    </div>
                  )}

                  {/* 1-Click WhatsApp Concierge */}
                  <div className="pt-2">
                    <a
                      href={`https://wa.me/91${selectedEnquiry.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `Namaste ${selectedEnquiry.name}! Piyush here from Muskan Collection. I am following up on your enquiry: "${selectedEnquiry.message}". How may we assist you with this outfit?`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Reply on WhatsApp
                    </a>
                  </div>
                </div>

                {/* Customer Message */}
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1 uppercase tracking-wider">
                    Customer Question / Message
                  </label>
                  <div className="bg-[var(--bg2)] border border-[var(--line)] p-3.5 rounded-xl text-xs text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
                    {selectedEnquiry.message}
                  </div>
                </div>

                {/* Linked Product if any */}
                {selectedEnquiry.product && (
                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1 uppercase tracking-wider">
                      Inquired Product
                    </label>
                    <div className="border border-rose-light p-3 rounded-xl flex items-center justify-between gap-3 bg-white">
                      <div>
                        <p className="text-xs font-semibold text-ink">{selectedEnquiry.product.name}</p>
                        <p className="text-xs text-[var(--text-muted)] font-mono">
                          ₹{Number(selectedEnquiry.product.price).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <Link
                        href={`/product/${selectedEnquiry.product.slug}`}
                        target="_blank"
                        className="p-1.5 rounded-lg border border-rose-light text-[var(--text-secondary)] hover:bg-blush/40 text-xs font-medium flex items-center gap-1"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}

                {/* Internal Staff Notes */}
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1 uppercase tracking-wider">
                    Internal Staff Notes
                  </label>
                  <textarea
                    rows={4}
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Log calls, bridal sizing requests, customer notes..."
                    className="w-full text-xs p-3 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                  <button
                    onClick={handleSaveNotes}
                    disabled={actionLoading}
                    className="mt-2 w-full py-2 bg-stone-900 text-white text-xs font-semibold rounded-lg hover:bg-stone-800 transition"
                  >
                    Save Notes
                  </button>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="p-4 bg-offwhite border-t border-rose-light flex items-center justify-between">
                <button
                  onClick={() => handleDelete(selectedEnquiry.id)}
                  className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Enquiry
                </button>
                <button
                  onClick={() => setSelectedEnquiry(null)}
                  className="px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-white border border-[var(--line)] rounded-lg hover:bg-[var(--surface-hover)]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
