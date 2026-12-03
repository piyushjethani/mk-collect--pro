'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Star,
  CheckCircle,
  XCircle,
  Trash2,
  Search,
  ExternalLink,
  RefreshCw,
  ShoppingBag,
  MessageSquare,
} from 'lucide-react';
import {
  getAdminReviews,
  updateAdminReview,
  deleteAdminReview,
} from '@/services/admin.service';
import { toast } from 'sonner';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'APPROVED'
  const [search, setSearch] = useState('');

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter === 'PENDING') params.approved = 'false';
      if (filter === 'APPROVED') params.approved = 'true';
      if (search) params.search = search;
      const res = await getAdminReviews(params);
      setReviews(res.data?.reviews || res.reviews || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchReviews();
    }, 200);
    return () => clearTimeout(delay);
  }, [filter, search]);

  const handleToggleApproval = async (review) => {
    try {
      await updateAdminReview(review.id, !review.isApproved);
      toast.success(`Review ${!review.isApproved ? 'approved' : 'rejected'}`);
      fetchReviews();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update review status');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this customer review?')) return;
    try {
      await deleteAdminReview(id);
      toast.success('Review deleted');
      fetchReviews();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete review');
    }
  };

  const pendingCount = reviews.filter((r) => !r.isApproved).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-burgundy">
            Customer Reviews & Ratings
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Moderate testimonials and authentic verified customer ratings.
          </p>
        </div>
        <button
          onClick={fetchReviews}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] border border-rose-light rounded-lg hover:bg-blush/40 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filter / Stats Bar */}
      <div className="bg-white p-4 rounded-xl border border-rose-light shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by customer name or comment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'PENDING', 'APPROVED'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                filter === tab
                  ? 'bg-burgundy text-white shadow-xs'
                  : 'bg-[var(--bg2)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {tab === 'ALL' ? 'All Reviews' : tab === 'PENDING' ? `Pending (${pendingCount})` : 'Approved'}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--text-muted)]">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-burgundy" />
            Loading customer reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare className="w-10 h-10 mx-auto text-[var(--text-muted)] mb-3" />
            <h3 className="text-base font-semibold text-ink">No reviews found</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Customer reviews submitted on product detail pages will appear here for moderation.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-offwhite border-b border-rose-light text-[var(--text-secondary)] font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">Feedback / Review</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-light/50">
                {reviews.map((r) => {
                  return (
                    <tr key={r.id} className="hover:bg-blush/20 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-ink">{r.customerName}</div>
                        {r.customerPhone && (
                          <div className="text-xs text-[var(--text-muted)] font-mono">
                            {r.customerPhone}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 max-w-[180px]">
                        {r.product ? (
                          <Link
                            href={`/product/${r.product.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium truncate"
                          >
                            <ShoppingBag className="w-3 h-3 shrink-0" />
                            <span className="truncate">{r.product.name}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </Link>
                        ) : (
                          <span className="text-[var(--text-muted)]">Deleted Product</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-0.5 text-champagne">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= r.rating ? 'fill-champagne' : 'text-[var(--text-muted)]'
                              }`}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 max-w-sm">
                        <p className="text-[var(--text-secondary)] line-clamp-3 leading-relaxed">{r.comment}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-muted)] whitespace-nowrap">
                        {new Date(r.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            r.isApproved
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}
                        >
                          {r.isApproved ? (
                            <>
                              <CheckCircle className="w-3 h-3" /> Approved
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" /> Pending
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleToggleApproval(r)}
                            className={`px-2.5 py-1 rounded text-xs font-semibold transition ${
                              r.isApproved
                                ? 'bg-[var(--bg2)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                                : 'bg-emerald-600 text-white hover:bg-emerald-700'
                            }`}
                          >
                            {r.isApproved ? 'Revoke' : 'Approve'}
                          </button>
                          <button
                            onClick={() => handleDelete(r.id)}
                            className="p-1.5 rounded text-[var(--text-muted)] hover:text-red-600 hover:bg-red-50 transition"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
    </div>
  );
}
