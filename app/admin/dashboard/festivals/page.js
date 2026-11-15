'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Sparkles,
  Calendar,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Upload,
  X,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import {
  getAdminFestivals,
  createAdminFestival,
  updateAdminFestival,
  deleteAdminFestival,
  getAdminOccasions,
  createAdminOccasion,
  updateAdminOccasion,
  deleteAdminOccasion,
  uploadToCloudinary,
} from '@/services/admin.service';
import { toast } from 'sonner';

export default function AdminFestivalsOccasionsPage() {
  const [activeTab, setActiveTab] = useState('festivals'); // 'festivals' | 'occasions'
  const [festivals, setFestivals] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [festRes, occRes] = await Promise.all([
        getAdminFestivals(),
        getAdminOccasions(),
      ]);
      setFestivals(festRes.data || festRes || []);
      setOccasions(occRes.data || occRes || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load festivals and occasions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreate = () => {
    setEditingItem(null);
    if (activeTab === 'festivals') {
      setFormData({
        name: '',
        slug: '',
        banner: '',
        description: '',
        startDate: '',
        endDate: '',
        isActive: true,
      });
    } else {
      setFormData({
        name: '',
        slug: '',
        image: '',
        description: '',
        displayOrder: '0',
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    if (activeTab === 'festivals') {
      setFormData({
        name: item.name,
        slug: item.slug,
        banner: item.banner || '',
        description: item.description || '',
        startDate: item.startDate ? new Date(item.startDate).toISOString().split('T')[0] : '',
        endDate: item.endDate ? new Date(item.endDate).toISOString().split('T')[0] : '',
        isActive: item.isActive,
      });
    } else {
      setFormData({
        name: item.name,
        slug: item.slug,
        image: item.image || '',
        description: item.description || '',
        displayOrder: (item.displayOrder || 0).toString(),
        isActive: item.isActive,
      });
    }
    setModalOpen(true);
  };

  const handleUploadImage = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadToCloudinary(file);
      setFormData((prev) => ({ ...prev, [field]: res.url }));
      toast.success('Image uploaded');
    } catch (err) {
      console.error(err);
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleToggleActive = async (item) => {
    try {
      if (activeTab === 'festivals') {
        await updateAdminFestival(item.id, { isActive: !item.isActive });
      } else {
        await updateAdminOccasion(item.id, { isActive: !item.isActive });
      }
      toast.success('Status updated');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this curation?')) return;
    try {
      if (activeTab === 'festivals') {
        await deleteAdminFestival(id);
      } else {
        await deleteAdminOccasion(id);
      }
      toast.success('Deleted successfully');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Name is required');
      return;
    }

    setSaving(true);
    try {
      if (activeTab === 'festivals') {
        const payload = {
          name: formData.name,
          slug: formData.slug || undefined,
          banner: formData.banner || null,
          description: formData.description || null,
          startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
          endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null,
          isActive: formData.isActive,
        };

        if (editingItem) {
          await updateAdminFestival(editingItem.id, payload);
          toast.success('Festival updated');
        } else {
          await createAdminFestival(payload);
          toast.success('Festival created');
        }
      } else {
        const payload = {
          name: formData.name,
          slug: formData.slug || undefined,
          image: formData.image || null,
          description: formData.description || null,
          displayOrder: parseInt(formData.displayOrder, 10) || 0,
          isActive: formData.isActive,
        };

        if (editingItem) {
          await updateAdminOccasion(editingItem.id, payload);
          toast.success('Occasion updated');
        } else {
          await createAdminOccasion(payload);
          toast.success('Occasion created');
        }
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save');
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
            Festivals & Occasions
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Curate dynamic festive collections (Diwali, Eid, Wedding) and occasion tags.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-deep-rose border border-rose-light rounded-lg hover:bg-blush/40 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-burgundy hover:bg-deep-rose rounded-lg shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            Add {activeTab === 'festivals' ? 'Festival' : 'Occasion'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-rose-light">
        <button
          onClick={() => setActiveTab('festivals')}
          className={`pb-3 px-4 text-sm font-semibold transition border-b-2 flex items-center gap-2 ${
            activeTab === 'festivals'
              ? 'border-burgundy text-burgundy'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Festivals ({festivals.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('occasions')}
          className={`pb-3 px-4 text-sm font-semibold transition border-b-2 flex items-center gap-2 ${
            activeTab === 'occasions'
              ? 'border-burgundy text-burgundy'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Occasions ({occasions.length})</span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-xl border border-rose-light p-12 text-center text-sm text-stone-500">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-burgundy" />
          Loading curations...
        </div>
      ) : activeTab === 'festivals' ? (
        /* Festivals Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {festivals.map((f) => (
            <div
              key={f.id}
              className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden flex flex-col group hover:shadow-md transition"
            >
              <div className="relative aspect-[16/9] w-full bg-stone-100 overflow-hidden">
                {f.banner ? (
                  <Image
                    src={f.banner}
                    alt={f.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs">
                    No banner image
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      f.isActive ? 'bg-emerald-600 text-white' : 'bg-stone-700 text-stone-300'
                    }`}
                  >
                    {f.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-lg font-bold text-burgundy">{f.name}</h3>
                  <p className="text-xs font-mono text-stone-500 mt-0.5">/festival/{f.slug}</p>
                  {f.description && (
                    <p className="text-xs text-stone-600 mt-2 line-clamp-2">{f.description}</p>
                  )}
                  {f.startDate && (
                    <p className="text-[11px] text-stone-500 mt-2">
                      Starts: {new Date(f.startDate).toLocaleDateString('en-IN')}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-rose-light flex items-center justify-between">
                  <button
                    onClick={() => handleToggleActive(f)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition ${
                      f.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-stone-100 text-stone-600 border-stone-300'
                    }`}
                  >
                    {f.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(f)}
                      className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:text-burgundy hover:bg-stone-50 transition"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(f.id)}
                      className="p-1.5 rounded-lg border border-stone-200 text-stone-400 hover:text-red-600 hover:bg-red-50 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Occasions Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {occasions.map((o) => (
            <div
              key={o.id}
              className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden flex flex-col group hover:shadow-md transition"
            >
              <div className="relative aspect-square w-full bg-stone-100 overflow-hidden">
                {o.image ? (
                  <Image
                    src={o.image}
                    alt={o.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs">
                    No image
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-1">
                  <span className="px-2 py-0.5 bg-ink/75 text-white text-[10px] font-semibold rounded">
                    Order: {o.displayOrder}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      o.isActive ? 'bg-emerald-600 text-white' : 'bg-stone-700 text-stone-300'
                    }`}
                  >
                    {o.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-base font-bold text-burgundy">{o.name}</h3>
                  <p className="text-xs font-mono text-stone-500 mt-0.5">/occasion/{o.slug}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-rose-light flex items-center justify-between">
                  <button
                    onClick={() => handleToggleActive(o)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition ${
                      o.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-stone-100 text-stone-600 border-stone-300'
                    }`}
                  >
                    {o.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(o)}
                      className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:text-burgundy hover:bg-stone-50 transition"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(o.id)}
                      className="p-1.5 rounded-lg border border-stone-200 text-stone-400 hover:text-red-600 hover:bg-red-50 transition"
                      title="Delete"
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
                {editingItem
                  ? `Edit ${activeTab === 'festivals' ? 'Festival' : 'Occasion'}`
                  : `Add New ${activeTab === 'festivals' ? 'Festival' : 'Occasion'}`}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">Name *</label>
                <input
                  type="text"
                  required
                  placeholder={
                    activeTab === 'festivals' ? 'e.g. Diwali Collection' : 'e.g. Wedding Reception'
                  }
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Custom Slug (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. diwali-collection"
                  value={formData.slug || ''}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full text-xs font-mono px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              {/* Image / Banner */}
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  {activeTab === 'festivals' ? 'Banner Image' : 'Image Tile'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://... or /uploads/... from device"
                    value={activeTab === 'festivals' ? formData.banner || '' : formData.image || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [activeTab === 'festivals' ? 'banner' : 'image']: e.target.value,
                      })
                    }
                    className="flex-1 text-xs px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-burgundy"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 bg-blush/60 hover:bg-blush border border-rose-light rounded-lg text-xs font-semibold text-burgundy transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadImage(e, activeTab === 'festivals' ? 'banner' : 'image')
                      }
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Rich description for SEO and category headers"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              {activeTab === 'festivals' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-stone-700 block mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={formData.startDate || ''}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-stone-700 block mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={formData.endDate || ''}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.displayOrder || '0'}
                    onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="curationIsActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 text-burgundy accent-burgundy rounded"
                />
                <label htmlFor="curationIsActive" className="text-xs text-stone-700 font-medium">
                  Active and visible in store navigation and filters
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-rose-light">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 bg-stone-100 rounded-lg hover:bg-stone-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-5 py-2 text-xs font-semibold text-white bg-burgundy rounded-lg hover:bg-deep-rose transition shadow-xs"
                >
                  {saving ? 'Saving...' : editingItem ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
