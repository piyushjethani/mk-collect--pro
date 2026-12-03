'use client';

import { useState, useEffect } from 'react';
import {
  Tag,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Edit2,
  Trash2,
  Calendar,
  AlertCircle,
  X,
  RefreshCw,
  Percent,
} from 'lucide-react';
import {
  getAdminCoupons,
  createAdminCoupon,
  updateAdminCoupon,
  deleteAdminCoupon,
} from '@/services/admin.service';
import { toast } from 'sonner';

const INITIAL_FORM = {
  code: '',
  description: '',
  discountType: 'PERCENT',
  discountValue: '',
  minOrderAmount: '',
  maxDiscountAmount: '',
  usageLimit: '',
  perCustomerLimit: '1',
  expiresAt: '',
  isActive: true,
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await getAdminCoupons();
      setCoupons(res.data?.coupons || res.coupons || []);
    } catch (err) {
      console.error('Failed to load coupons:', err);
      toast.error('Failed to fetch coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setFormData(INITIAL_FORM);
    setModalOpen(true);
  };

  const handleOpenEdit = (c) => {
    setEditingCoupon(c);
    setFormData({
      code: c.code,
      description: c.description || '',
      discountType: c.discountType,
      discountValue: c.discountValue.toString(),
      minOrderAmount: c.minOrderAmount ? c.minOrderAmount.toString() : '',
      maxDiscountAmount: c.maxDiscountAmount ? c.maxDiscountAmount.toString() : '',
      usageLimit: c.usageLimit ? c.usageLimit.toString() : '',
      perCustomerLimit: c.perCustomerLimit ? c.perCustomerLimit.toString() : '1',
      expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().split('T')[0] : '',
      isActive: c.isActive,
    });
    setModalOpen(true);
  };

  const handleToggleActive = async (coupon) => {
    try {
      await updateAdminCoupon(coupon.id, { isActive: !coupon.isActive });
      toast.success(`Coupon ${!coupon.isActive ? 'activated' : 'deactivated'}`);
      fetchCoupons();
    } catch (err) {
      console.error(err);
      toast.error('Failed to toggle coupon status');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await deleteAdminCoupon(id);
      toast.success('Coupon deleted');
      fetchCoupons();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete coupon');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.code || !formData.discountValue) {
      toast.error('Code and discount value are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        code: formData.code.trim().toUpperCase(),
        description: formData.description,
        discountType: formData.discountType,
        discountValue: parseFloat(formData.discountValue),
        minOrderAmount: formData.minOrderAmount ? parseFloat(formData.minOrderAmount) : 0,
        maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : null,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit, 10) : null,
        perCustomerLimit: formData.perCustomerLimit ? parseInt(formData.perCustomerLimit, 10) : 1,
        expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : null,
        isActive: formData.isActive,
      };

      if (editingCoupon) {
        await updateAdminCoupon(editingCoupon.id, payload);
        toast.success('Coupon updated successfully');
      } else {
        await createAdminCoupon(payload);
        toast.success('Coupon created successfully');
      }
      setModalOpen(false);
      fetchCoupons();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const filteredCoupons = coupons.filter(
    (c) =>
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-burgundy">
            Coupons & Discounts
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Create festive promotions, percentage discounts, and minimum order rules.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchCoupons}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] border border-rose-light rounded-lg hover:bg-blush/40 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-burgundy hover:bg-deep-rose rounded-lg shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            Add Coupon
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-xl border border-rose-light shadow-xs flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search coupon code or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
          />
        </div>
        <p className="text-xs text-[var(--text-muted)] font-medium hidden sm:block">
          Total: <span className="font-bold text-burgundy">{coupons.length}</span> coupons
        </p>
      </div>

      {/* Coupons Table */}
      <div className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--text-muted)]">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-burgundy" />
            Loading coupons...
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="p-12 text-center">
            <Tag className="w-10 h-10 mx-auto text-[var(--text-muted)] mb-3" />
            <h3 className="text-base font-semibold text-ink">No coupons found</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Click &quot;Add Coupon&quot; to create your first boutique promo code.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-offwhite border-b border-rose-light text-[var(--text-secondary)] font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Coupon Code</th>
                  <th className="py-3 px-4">Discount</th>
                  <th className="py-3 px-4">Conditions</th>
                  <th className="py-3 px-4">Usage</th>
                  <th className="py-3 px-4">Validity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-light/50">
                {filteredCoupons.map((c) => {
                  const isExpired = c.expiresAt && new Date(c.expiresAt) < new Date();
                  const isExhausted = c.usageLimit && c.usedCount >= c.usageLimit;

                  return (
                    <tr key={c.id} className="hover:bg-blush/20 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-burgundy text-sm tracking-wide">
                          {c.code}
                        </div>
                        {c.description && (
                          <div className="text-xs text-[var(--text-muted)] line-clamp-1">{c.description}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-ink">
                          {c.discountType === 'PERCENT'
                            ? `${c.discountValue}% OFF`
                            : `₹${Number(c.discountValue).toLocaleString('en-IN')} FLAT`}
                        </span>
                        {c.maxDiscountAmount && (
                          <div className="text-xs text-[var(--text-muted)]">
                            Up to ₹{Number(c.maxDiscountAmount).toLocaleString('en-IN')}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                        {Number(c.minOrderAmount) > 0 ? (
                          <div>Min ₹{Number(c.minOrderAmount).toLocaleString('en-IN')}</div>
                        ) : (
                          <div className="text-[var(--text-muted)]">No minimum</div>
                        )}
                        <div className="text-xs text-[var(--text-muted)]">
                          {c.perCustomerLimit} per customer
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-medium text-[var(--text-secondary)]">
                          {c.usedCount}
                          {c.usageLimit ? ` / ${c.usageLimit}` : ' used'}
                        </span>
                        {isExhausted && (
                          <div className="text-xs font-semibold text-red-600">Exhausted</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                        {c.expiresAt ? (
                          <div>
                            {new Date(c.expiresAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                            {isExpired && (
                              <div className="text-xs font-semibold text-red-600">Expired</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[var(--text-muted)]">No expiry</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleActive(c)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border transition ${
                            c.isActive && !isExpired && !isExhausted
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-[var(--bg2)] text-[var(--text-muted)] border-[var(--line)]'
                          }`}
                        >
                          {c.isActive && !isExpired && !isExhausted ? (
                            <>
                              <CheckCircle className="w-3 h-3" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" /> Inactive
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(c)}
                            className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(c.id)}
                            className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--text-muted)] hover:text-red-600 hover:bg-red-50 transition"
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-xs transition-opacity"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-rose-light max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-rose-light">
              <h3 className="font-serif text-lg font-bold text-burgundy">
                {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DIWALI20"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full font-mono text-sm uppercase px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. 20% festive discount on all royal couture"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Discount Type *
                  </label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  >
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    placeholder={formData.discountType === 'PERCENT' ? 'e.g. 15' : 'e.g. 500'}
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Min Order Amount (₹)
                  </label>
                  <input
                    type="number"
                    step="1"
                    placeholder="e.g. 2500"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Max Discount (₹, for %)
                  </label>
                  <input
                    type="number"
                    step="1"
                    placeholder="e.g. 3000"
                    value={formData.maxDiscountAmount}
                    onChange={(e) => setFormData({ ...formData, maxDiscountAmount: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Total Usage Limit
                  </label>
                  <input
                    type="number"
                    step="1"
                    placeholder="Leave empty for unlimited"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Per Customer Limit
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={formData.perCustomerLimit}
                    onChange={(e) => setFormData({ ...formData, perCustomerLimit: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Expiry Date
                </label>
                <input
                  type="date"
                  value={formData.expiresAt}
                  onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 text-burgundy accent-burgundy rounded"
                />
                <label htmlFor="isActive" className="text-xs text-[var(--text-secondary)] font-medium">
                  Coupon is active and available for customer use
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-rose-light">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg2)] rounded-lg hover:bg-[var(--surface-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold text-white bg-burgundy rounded-lg hover:bg-deep-rose transition shadow-xs"
                >
                  {saving ? 'Saving...' : editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
