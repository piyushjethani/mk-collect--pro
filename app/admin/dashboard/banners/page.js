'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Flag,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Upload,
  ExternalLink,
  X,
  RefreshCw,
  Eye,
} from 'lucide-react';
import {
  getAdminBanners,
  createAdminBanner,
  updateAdminBanner,
  deleteAdminBanner,
  uploadToCloudinary,
} from '@/services/admin.service';
import { toast } from 'sonner';

const INITIAL_FORM = {
  title: '',
  subtitle: '',
  ctaText: 'Explore Collection →',
  ctaUrl: '/collections/lehengas',
  imageUrl: '',
  mobileImageUrl: '',
  videoUrl: '',
  type: 'IMAGE',
  displayOrder: '0',
  isActive: true,
};

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await getAdminBanners();
      setBanners(res.data?.banners || res.banners || []);
    } catch (err) {
      console.error('Failed to load banners:', err);
      toast.error('Failed to fetch hero banners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleOpenCreate = () => {
    setEditingBanner(null);
    setFormData(INITIAL_FORM);
    setModalOpen(true);
  };

  const handleOpenEdit = (b) => {
    setEditingBanner(b);
    setFormData({
      title: b.title,
      subtitle: b.subtitle || '',
      ctaText: b.ctaText || '',
      ctaUrl: b.ctaUrl || '',
      imageUrl: b.imageUrl,
      mobileImageUrl: b.mobileImageUrl || '',
      videoUrl: b.videoUrl || '',
      type: b.type || 'IMAGE',
      displayOrder: (b.displayOrder || 0).toString(),
      isActive: b.isActive,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const res = await uploadToCloudinary(file);
      setFormData((prev) => ({ ...prev, imageUrl: res.url }));
      toast.success('Banner image uploaded');
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload image to Cloudinary');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleToggleActive = async (b) => {
    try {
      await updateAdminBanner(b.id, { isActive: !b.isActive });
      toast.success(`Banner ${!b.isActive ? 'activated' : 'deactivated'}`);
      fetchBanners();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update banner status');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this banner?')) return;
    try {
      await deleteAdminBanner(id);
      toast.success('Banner deleted');
      fetchBanners();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete banner');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.imageUrl) {
      toast.error('Title and banner image are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title,
        subtitle: formData.subtitle,
        ctaText: formData.ctaText,
        ctaUrl: formData.ctaUrl,
        imageUrl: formData.imageUrl,
        mobileImageUrl: formData.mobileImageUrl || null,
        videoUrl: formData.videoUrl || null,
        type: formData.type,
        displayOrder: parseInt(formData.displayOrder, 10) || 0,
        isActive: formData.isActive,
      };

      if (editingBanner) {
        await updateAdminBanner(editingBanner.id, payload);
        toast.success('Banner updated successfully');
      } else {
        await createAdminBanner(payload);
        toast.success('Banner created successfully');
      }
      setModalOpen(false);
      fetchBanners();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save banner');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-burgundy">
            Hero & Promo Banners
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Manage the homepage carousel slides and high-impact couture announcements.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchBanners}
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
            Add Banner
          </button>
        </div>
      </div>

      {/* Banner Cards Grid */}
      {loading ? (
        <div className="bg-white rounded-xl border border-rose-light p-12 text-center text-sm text-[var(--text-muted)]">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-burgundy" />
          Loading hero banners...
        </div>
      ) : banners.length === 0 ? (
        <div className="bg-white rounded-xl border border-rose-light p-12 text-center">
          <Flag className="w-10 h-10 mx-auto text-[var(--text-muted)] mb-3" />
          <h3 className="text-base font-semibold text-ink">No banners found</h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Create your first homepage slide to welcome visitors in royal style.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {banners.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden flex flex-col group hover:shadow-md transition"
            >
              {/* Image Preview */}
              <div className="relative aspect-[21/9] w-full bg-[var(--bg2)] overflow-hidden">
                {b.imageUrl ? (
                  <Image
                    src={b.imageUrl}
                    alt={b.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)] text-xs">
                    No image
                  </div>
                )}
                {/* Overlay Badge */}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2.5 py-1 bg-ink/75 backdrop-blur-xs text-white text-xs font-semibold rounded-md">
                    Order: {b.displayOrder}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
                      b.isActive
                        ? 'bg-emerald-600/90 text-white border-emerald-500'
                        : 'bg-stone-800/90 text-[#D6CFC4] border-stone-600'
                    }`}
                  >
                    {b.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
              </div>

              {/* Banner Details */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-lg font-bold text-burgundy">{b.title}</h3>
                  {b.subtitle && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{b.subtitle}</p>}
                  {b.ctaText && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-[var(--text-secondary)] font-medium">
                      <span>CTA: {b.ctaText}</span>
                      <span className="text-[var(--text-muted)]">({b.ctaUrl || '/'})</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-rose-light flex items-center justify-between">
                  <button
                    onClick={() => handleToggleActive(b)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition ${
                      b.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-[var(--bg2)] text-[var(--text-secondary)] border-[var(--line)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    {b.isActive ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Active
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Inactive
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(b)}
                      className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition"
                      title="Edit banner"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(b.id)}
                      className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--text-muted)] hover:text-red-600 hover:bg-red-50 transition"
                      title="Delete banner"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-xs transition-opacity"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-rose-light max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-rose-light">
              <h3 className="font-serif text-lg font-bold text-burgundy">
                {editingBanner ? 'Edit Banner' : 'Create New Hero Banner'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Banner Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. The Royal Couture Edit 2026"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Subtitle</label>
                <input
                  type="text"
                  placeholder="e.g. Discover Timeless Hand-Embroidered Bridal Splendour"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              {/* Banner Image / Upload */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Banner Image *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="https://... or /uploads/... from device"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="flex-1 text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 bg-blush/60 hover:bg-blush border border-rose-light rounded-lg text-xs font-semibold text-burgundy transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                    />
                  </label>
                </div>
                {formData.imageUrl && (
                  <div className="mt-2 relative aspect-[21/9] rounded-lg overflow-hidden border border-rose-light bg-[var(--bg2)]">
                    <Image
                      src={formData.imageUrl}
                      alt="Banner Preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    CTA Button Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Explore Collection →"
                    value={formData.ctaText}
                    onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    CTA Link URL
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. /collections/lehengas"
                    value={formData.ctaUrl}
                    onChange={(e) => setFormData({ ...formData, ctaUrl: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  >
                    <option value="IMAGE">Image Slide</option>
                    <option value="VIDEO">Video Slide</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="bannerIsActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 text-burgundy accent-burgundy rounded"
                />
                <label htmlFor="bannerIsActive" className="text-xs text-[var(--text-secondary)] font-medium">
                  Banner is active and displayed in homepage hero slider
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
                  {saving ? 'Saving...' : editingBanner ? 'Update Banner' : 'Create Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
