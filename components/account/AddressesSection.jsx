'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Briefcase,
  Check,
  Edit3,
  Home,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAddress,
  deleteAddress,
  getAddresses,
  updateAddress,
} from '@/services/customer-account.service';
import { toast } from 'sonner';

const ADDRESS_LABELS = [
  { id: 'Home', icon: Home },
  { id: 'Work', icon: Briefcase },
  { id: 'Other', icon: MapPin },
];

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  phone: '',
  houseStreet: '',
  area: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
};

export default function AddressesSection({ customer, onDefaultAddressSync }) {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAddresses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAddresses();
      setAddresses(data?.addresses || []);
    } catch (err) {
      toast.error(err?.message || 'Failed to load saved addresses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const openAddModal = () => {
    if (addresses.length >= 5) {
      toast.error('You can save up to 5 addresses. Please remove an existing address first.');
      return;
    }
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      fullName: customer?.name || '',
      phone: customer?.phone || '',
      isDefault: addresses.length === 0,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (addr) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label || 'Home',
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      houseStreet: addr.houseStreet || '',
      area: addr.area || '',
      landmark: addr.landmark || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
      isDefault: Boolean(addr.isDefault),
    });
    setErrors({});
    setModalOpen(true);
  };

  const validateForm = () => {
    const next = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Full name is required.';
    if (!/^\d{10}$/.test(form.phone)) next.phone = 'Enter a valid 10-digit phone number.';
    if (form.houseStreet.trim().length < 3) next.houseStreet = 'House/street details required.';
    if (form.area.trim().length < 2) next.area = 'Area/locality is required.';
    if (form.city.trim().length < 2) next.city = 'City is required.';
    if (form.state.trim().length < 2) next.state = 'State is required.';
    if (!/^\d{6}$/.test(form.pincode)) next.pincode = 'Enter a valid 6-digit pincode.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      if (editingId) {
        await updateAddress(editingId, form);
        toast.success('Address updated successfully.');
      } else {
        await createAddress(form);
        toast.success('New address added.');
      }
      setModalOpen(false);
      await loadAddresses();
      onDefaultAddressSync?.();
    } catch (err) {
      toast.error(err?.message || 'Unable to save address.');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (addr) => {
    try {
      await updateAddress(addr.id, { ...addr, isDefault: true });
      toast.success('Default delivery address updated.');
      await loadAddresses();
      onDefaultAddressSync?.();
    } catch (err) {
      toast.error(err?.message || 'Unable to update default address.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAddress(deleteTarget.id);
      toast.success('Address deleted.');
      setDeleteTarget(null);
      await loadAddresses();
      onDefaultAddressSync?.();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete address.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-[0_1px_3px_rgba(17,17,17,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--line)]">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[#B69A69] font-medium">
              Delivery Book ({addresses.length} / 5)
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[var(--ink)] mt-0.5">
              Saved Addresses
            </h2>
            <p className="text-xs text-[var(--mute)] mt-1">
              Manage up to 5 delivery addresses for faster luxury checkout.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            disabled={addresses.length >= 5}
            className="self-start sm:self-center inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium uppercase tracking-[0.14em] hover:opacity-90 transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Address</span>
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-44 rounded-xl border border-[var(--line)] bg-[var(--bg2)] animate-pulse"
              />
            ))}
          </div>
        ) : addresses.length === 0 ? (
          <div className="py-12 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg2)] border border-[var(--line)] flex items-center justify-center text-[var(--text-primary)]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl text-[var(--ink)]">No saved addresses yet</h3>
              <p className="text-xs text-[var(--mute)] mt-1 max-w-sm mx-auto">
                Save your home or boutique address so future orders arrive effortlessly.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs uppercase tracking-[0.14em] hover:opacity-90 transition-opacity"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Address</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
            {addresses.map((addr) => {
              const LabelIcon =
                ADDRESS_LABELS.find((item) => item.id === addr.label)?.icon || MapPin;
              return (
                <div
                  key={addr.id}
                  className={`rounded-xl border p-5 flex flex-col justify-between transition-all ${
                    addr.isDefault
                      ? 'border-[var(--ink)] bg-[#FAF8F5] dark:bg-[var(--bg2)]'
                      : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)]/40'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg2)] border border-[var(--line)] text-xs font-medium text-[var(--ink)]">
                        <LabelIcon className="w-3 h-3 text-[#B69A69]" />
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs uppercase tracking-[0.12em]">
                          <Check className="w-2.5 h-2.5" />
                          Default
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium text-[var(--ink)]">{addr.fullName}</p>
                    <p className="text-xs text-[var(--mute)] mt-0.5">+91 {addr.phone}</p>
                    <p className="text-xs text-[var(--ink)]/85 mt-2.5 leading-relaxed">
                      {addr.houseStreet}, {addr.area}
                      {addr.landmark ? `, Near ${addr.landmark}` : ''}
                      <br />
                      {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-4 mt-4 border-t border-[var(--line)]">
                    <button
                      type="button"
                      onClick={() => openEditModal(addr)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] hover:text-[#B69A69] transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(addr)}
                        className="text-xs font-medium text-[var(--mute)] hover:text-[var(--ink)] transition-colors"
                      >
                        Set as Default
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(addr)}
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7 shadow-xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--line)]">
              <h3 className="font-serif text-2xl text-[var(--ink)]">
                {editingId ? 'Edit Address' : 'Add New Address'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--bg2)] text-[var(--mute)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="pt-5 space-y-4">
              {/* Address Type */}
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-2">
                  Address Type
                </label>
                <div className="flex gap-2">
                  {ADDRESS_LABELS.map(({ id, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setForm({ ...form, label: id })}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-medium transition-colors ${
                        form.label === id
                          ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)]'
                          : 'border-[var(--line)] text-[var(--mute)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{id}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    placeholder="Receiver full name"
                  />
                  {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    10-Digit Mobile Number *
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                    }
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    placeholder="9876543210"
                  />
                  {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                  House No. / Building / Street *
                </label>
                <input
                  type="text"
                  value={form.houseStreet}
                  onChange={(e) => setForm({ ...form, houseStreet: e.target.value })}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  placeholder="House 14, Shastri Nagar Main Road"
                />
                {errors.houseStreet && (
                  <p className="text-xs text-rose-600 mt-1">{errors.houseStreet}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    Area / Locality *
                  </label>
                  <input
                    type="text"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    placeholder="Colony or Sector"
                  />
                  {errors.area && <p className="text-xs text-rose-600 mt-1">{errors.area}</p>}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    placeholder="Opposite City Park"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    placeholder="Bhilwara"
                  />
                  {errors.city && <p className="text-xs text-rose-600 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    placeholder="Rajasthan"
                  />
                  {errors.state && <p className="text-xs text-rose-600 mt-1">{errors.state}</p>}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    6-Digit Pincode *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) =>
                      setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                    }
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    placeholder="311001"
                  />
                  {errors.pincode && <p className="text-xs text-rose-600 mt-1">{errors.pincode}</p>}
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="w-4 h-4 accent-[#111111] rounded"
                />
                <span className="text-xs text-[var(--ink)]">Set as my default delivery address</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-lg border border-[var(--line)] text-xs uppercase tracking-[0.14em] text-[var(--mute)] hover:text-[var(--ink)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium uppercase tracking-[0.14em] hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingId ? 'Save Address' : 'Save New Address'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xl space-y-4">
            <h3 className="font-serif text-xl text-[var(--ink)]">Remove Address?</h3>
            <p className="text-xs text-[var(--mute)] leading-relaxed">
              Are you sure you want to delete the{' '}
              <strong className="text-[var(--ink)]">{deleteTarget.label}</strong> address for{' '}
              {deleteTarget.fullName}? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-[var(--line)] text-xs text-[var(--mute)] hover:text-[var(--ink)]"
              >
                Keep Address
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Address</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
