'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Award,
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
  Sparkles,
  ArrowUpDown,
} from 'lucide-react';
import {
  getAdminCelebrityLooks,
  createAdminCelebrityLook,
  updateAdminCelebrityLook,
  deleteAdminCelebrityLook,
  uploadToCloudinary,
} from '@/services/admin.service';
import { toast } from 'sonner';

const INITIAL_FORM = {
  celebrity: '',
  caption: '',
  tag: '',
  imageUrl: '',
  displayOrder: '0',
  isActive: true,
};

export default function AdminCelebrityLooksPage() {
  const [looks, setLooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLook, setEditingLook] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchLooks = async () => {
    setLoading(true);
    try {
      const res = await getAdminCelebrityLooks();
      setLooks(res.data || []);
    } catch (err) {
      console.error('Failed to load celebrity looks:', err);
      toast.error('Failed to fetch celebrity looks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLooks();
  }, []);

  const handleOpenCreate = () => {
    setEditingLook(null);
    setFormData(INITIAL_FORM);
    setModalOpen(true);
  };

  const handleOpenEdit = (look) => {
    setEditingLook(look);
    setFormData({
      celebrity: look.celebrity,
      caption: look.caption || '',
      tag: look.tag || '',
      imageUrl: look.imageUrl,
      displayOrder: String(look.displayOrder ?? 0),
      isActive: look.isActive,
    });
    setModalOpen(true);
  };

  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (JPEG, PNG, WebP)');
      return;
    }

    setUploadingImage(true);
    try {
      const res = await uploadToCloudinary(file);
      setFormData((prev) => ({
        ...prev,
        imageUrl: res.url,
      }));
      toast.success('Portrait image uploaded successfully!');
    } catch (err) {
      console.error('Image upload failed:', err);
      toast.error('Failed to upload image. You can also paste an image URL directly.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.celebrity.trim()) {
      toast.error('Celebrity or personality name is required');
      return;
    }

    if (!formData.imageUrl.trim()) {
      toast.error('Please upload an image or provide an image URL');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        celebrity: formData.celebrity.trim(),
        caption: formData.caption.trim() || null,
        tag: formData.tag.trim() || null,
        imageUrl: formData.imageUrl.trim(),
        displayOrder: parseInt(formData.displayOrder, 10) || 0,
        isActive: Boolean(formData.isActive),
      };

      if (editingLook) {
        await updateAdminCelebrityLook(editingLook.id, payload);
        toast.success(`Updated look for ${payload.celebrity}`);
      } else {
        await createAdminCelebrityLook(payload);
        toast.success(`Created look for ${payload.celebrity}`);
      }

      setModalOpen(false);
      fetchLooks();
    } catch (err) {
      console.error('Failed to save celebrity look:', err);
      toast.error(err.response?.data?.message || 'Failed to save celebrity look');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (look) => {
    try {
      await updateAdminCelebrityLook(look.id, {
        isActive: !look.isActive,
      });
      toast.success(
        `Look is now ${!look.isActive ? 'Active (Visible on Homepage)' : 'Hidden'}`
      );
      setLooks((prev) =>
        prev.map((item) =>
          item.id === look.id ? { ...item, isActive: !item.isActive } : item
        )
      );
    } catch (err) {
      console.error('Failed to toggle status:', err);
      toast.error('Could not update status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminCelebrityLook(id);
      toast.success('Celebrity look removed successfully');
      setLooks((prev) => prev.filter((item) => item.id !== id));
      setDeleteId(null);
    } catch (err) {
      console.error('Delete failed:', err);
      toast.error('Failed to delete celebrity look');
    }
  };

  const activeCount = looks.filter((l) => l.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-rose-light shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-burgundy/10 text-burgundy">
              <Award className="w-5 h-5" />
            </span>
            <h1 className="font-serif text-2xl font-bold text-burgundy">
              In MC & Seen On Icons
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Manage celebrity & influencer portrait slides shown in the editorial carousel below the Hero Banner.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchLooks}
            disabled={loading}
            className="p-2.5 rounded-xl border border-rose-light text-[var(--text-secondary)] hover:bg-blush/30 hover:text-[var(--text-primary)] transition-all disabled:opacity-50"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-burgundy hover:bg-burgundy/90 text-white rounded-xl text-sm font-medium transition-all shadow-md hover:shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Add Celebrity Look</span>
          </button>
        </div>
      </div>

      {/* Stats Quick Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-rose-light flex items-center justify-between">
          <div>
            <p className="text-xs text-charcoal/70 uppercase tracking-wider font-medium">Total Looks</p>
            <p className="text-2xl font-serif font-bold text-burgundy mt-1">{looks.length}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-blush/40 flex items-center justify-center text-burgundy font-serif font-bold">
            {looks.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-rose-light flex items-center justify-between">
          <div>
            <p className="text-xs text-charcoal/70 uppercase tracking-wider font-medium">Active On Homepage</p>
            <p className="text-2xl font-serif font-bold text-emerald-700 mt-1">{activeCount}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-rose-light flex items-center justify-between">
          <div>
            <p className="text-xs text-charcoal/70 uppercase tracking-wider font-medium">Auto-Slide Interval</p>
            <p className="text-2xl font-serif font-bold text-burgundy mt-1">4.0s</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Looks Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-rose-light p-12 text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-burgundy mx-auto mb-3" />
          <p className="text-sm text-charcoal/70 font-medium">Loading celebrity looks...</p>
        </div>
      ) : looks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-rose-light p-12 text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-blush/40 flex items-center justify-center text-burgundy mx-auto">
            <Award className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-lg font-bold text-burgundy">No Celebrity Looks Yet</h3>
          <p className="text-sm text-charcoal/70 max-w-md mx-auto">
            Add celebrity and influencer looks to showcase prestigious personalities wearing Muskan Collection outfits on your homepage.
          </p>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-burgundy text-white rounded-xl text-sm font-medium shadow-sm hover:bg-burgundy/90"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Look</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {looks.map((look) => (
            <div
              key={look.id}
              className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col group ${
                look.isActive
                  ? 'border-rose-light/80 shadow-sm hover:shadow-md'
                  : 'border-charcoal/10 opacity-70 bg-[var(--bg2)]/60'
              }`}
            >
              {/* Image Preview Container */}
              <div className="relative aspect-[3/4] w-full bg-[var(--bg2)] overflow-hidden">
                <Image
                  src={look.imageUrl}
                  alt={look.celebrity}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                />

                {/* Status Badges Overlay */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full backdrop-blur-md shadow-sm ${
                      look.isActive
                        ? 'bg-emerald-600/90 text-white'
                        : 'bg-stone-800/80 text-[#D6CFC4]'
                    }`}
                  >
                    {look.isActive ? (
                      <>
                        <CheckCircle className="w-3 h-3" /> Active
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3" /> Hidden
                      </>
                    )}
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-white/90 text-burgundy backdrop-blur-md shadow-sm">
                    Order: {look.displayOrder}
                  </span>
                </div>

                {look.tag && (
                  <div className="absolute bottom-3 left-3 z-10">
                    <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-burgundy/85 text-white backdrop-blur-sm">
                      {look.tag}
                    </span>
                  </div>
                )}
              </div>

              {/* Card Details */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif font-bold text-sm text-burgundy tracking-wide line-clamp-1">
                    {look.celebrity}
                  </h3>
                  {look.caption && (
                    <p className="text-xs text-charcoal/80 line-clamp-2 mt-1 leading-relaxed">
                      {look.caption}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-4 mt-3 border-t border-rose-light/40 flex items-center justify-between">
                  {/* Quick Active Toggle */}
                  <button
                    onClick={() => handleToggleActive(look)}
                    className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      look.isActive
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-[var(--bg2)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    {look.isActive ? 'Active' : 'Hidden'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(look)}
                      className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-blush/40 rounded-lg transition-colors"
                      title="Edit Look"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteId(look.id)}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Look"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl border border-rose-light max-w-xl w-full p-6 shadow-2xl relative my-8 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-rose-light mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-burgundy/10 text-burgundy">
                  <Award className="w-5 h-5" />
                </span>
                <h2 className="font-serif text-lg font-bold text-burgundy">
                  {editingLook ? 'Edit Celebrity Look' : 'Add Celebrity Look'}
                </h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-charcoal/60 hover:text-[var(--text-primary)] hover:bg-blush/40"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Celebrity Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                  Celebrity / Icon Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ANANYA PANDAY & NAVYA NAVELI NANDA"
                  value={formData.celebrity}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, celebrity: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy font-serif"
                />
              </div>

              {/* Tag / Collection Badge */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                  Collection Tag / Event (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Couture Saree Edit, Bridal Atelier, Red Carpet Gala"
                  value={formData.tag}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, tag: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy"
                />
              </div>

              {/* Caption / Outfit Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                  Outfit Caption / Highlights
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Bespoke Silver Sequin Bustier & Ivory Pleated Saree"
                  value={formData.caption}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, caption: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy"
                />
              </div>

              {/* Image Upload & URL */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                  Portrait Image <span className="text-rose-500">*</span> (Aspect Ratio 3:4 Recommended)
                </label>

                {/* Upload Button */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center mb-2">
                  <label className="flex items-center gap-2 px-4 py-2 bg-blush/40 hover:bg-blush/70 text-burgundy rounded-xl text-xs font-semibold cursor-pointer border border-burgundy/20 transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingImage ? 'Uploading Image...' : 'Upload Image File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                  <span className="text-xs text-charcoal/60">or paste direct image URL below</span>
                </div>

                <input
                  type="text"
                  required
                  placeholder="https://... or /images/in-mc/..."
                  value={formData.imageUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-xs focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy font-mono"
                />

                {/* Image Live Preview */}
                {formData.imageUrl && (
                  <div className="mt-3 flex items-center gap-3 p-2 bg-[var(--bg2)] rounded-xl border border-rose-light/60">
                    <div className="relative w-14 h-18 rounded-lg overflow-hidden bg-stone-200 shrink-0 aspect-[3/4]">
                      <Image
                        src={formData.imageUrl}
                        alt="Preview"
                        fill
                        className="object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                    <div className="text-xs text-charcoal/80 truncate">
                      <p className="font-medium text-burgundy">Image Preview Ready</p>
                      <p className="text-xs text-charcoal/60 truncate font-mono">{formData.imageUrl}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Display Order & Active Toggle */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, displayOrder: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy"
                  />
                  <p className="text-xs text-charcoal/60 mt-1">Lower numbers appear first.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Visibility Status
                  </label>
                  <div className="flex items-center h-10">
                    <label className="inline-flex items-center cursor-pointer gap-2.5">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, isActive: e.target.checked }))
                        }
                        className="sr-only peer"
                      />
                      <div className="relative w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-[var(--line)] after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-burgundy"></div>
                      <span className="text-xs font-medium text-charcoal">
                        {formData.isActive ? 'Active (Visible)' : 'Hidden'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-rose-light mt-6">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-rose-light text-charcoal text-sm font-medium hover:bg-[var(--surface-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-5 py-2.5 bg-burgundy text-white rounded-xl text-sm font-medium hover:bg-burgundy/90 transition-all shadow-md disabled:opacity-50 flex items-center gap-2"
                >
                  {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>{editingLook ? 'Update Look' : 'Create Look'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-rose-light max-w-sm w-full p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-burgundy">Delete Celebrity Look?</h3>
              <p className="text-xs text-charcoal/70 mt-1">
                Are you sure you want to remove this look from the homepage editorial section?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-rose-light text-charcoal text-xs font-medium hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-medium hover:bg-rose-700 transition-colors shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
