'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  Calendar,
  Plus,
  Edit2,
  Trash2,
  Upload,
  X,
  RefreshCw,
  ExternalLink,
  Search,
  Check,
  Shirt,
} from 'lucide-react';
import {
  getAdminFestivals,
  createAdminFestival,
  updateAdminFestival,
  updateAdminFestivalProducts,
  deleteAdminFestival,
  getAdminOccasions,
  createAdminOccasion,
  updateAdminOccasion,
  deleteAdminOccasion,
  getAdminProducts,
  getAdminCategories,
  getAdminColors,
  getAdminSizes,
  createAdminProduct,
  uploadToCloudinary,
} from '@/services/admin.service';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminFestivalsOccasionsPage() {
  const [activeTab, setActiveTab] = useState('festivals'); // 'festivals' | 'occasions'
  const [festivals, setFestivals] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create / Edit Festival or Occasion Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Dress Manager Modal (for a selected festival)
  const [dressModalFestival, setDressModalFestival] = useState(null);
  const [dressModalTab, setDressModalTab] = useState('assign'); // 'assign' | 'create'
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [dressSearch, setDressSearch] = useState('');
  const [savingDresses, setSavingDresses] = useState(false);

  // Quick Add New Dress Form (links immediately to festival)
  const [quickDress, setQuickDress] = useState({
    name: '',
    sku: '',
    categoryId: '',
    basePrice: '',
    imageUrl: '',
    shortDescription: '',
    isNewArrival: true,
  });
  const [uploadingDressImg, setUploadingDressImg] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [festRes, occRes, prodRes, catRes, colRes, szRes] = await Promise.all([
        getAdminFestivals(),
        getAdminOccasions(),
        getAdminProducts({ limit: 200 }),
        getAdminCategories(),
        getAdminColors(),
        getAdminSizes(),
      ]);
      setFestivals(festRes.data || festRes || []);
      setOccasions(occRes.data || occRes || []);
      setAllProducts(prodRes.data?.data || prodRes.data || []);
      setCategories(catRes || []);
      setColors(colRes || []);
      setSizes(szRes || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load festivals and dresses');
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
        displayOrder: '0',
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
        displayOrder: String(item.displayOrder ?? 0),
        isActive: item.isActive,
      });
    } else {
      setFormData({
        name: item.name,
        slug: item.slug,
        image: item.image || '',
        description: item.description || '',
        displayOrder: String(item.displayOrder ?? 0),
        isActive: item.isActive,
      });
    }
    setModalOpen(true);
  };

  const handleOpenDressManager = (festival, tab = 'assign') => {
    const existingIds = (festival.products || [])
      .map((fp) => fp.productId || fp.product?.id)
      .filter(Boolean);
    setDressModalFestival(festival);
    setSelectedProductIds(existingIds);
    setDressSearch('');
    setDressModalTab(tab);
    setQuickDress({
      name: '',
      sku: `MC-FST-${Date.now().toString().slice(-4)}`,
      categoryId: categories[0]?.id || '',
      basePrice: '',
      imageUrl: '',
      shortDescription: '',
      isNewArrival: true,
    });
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

  const handleUploadDressImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDressImg(true);
    try {
      const res = await uploadToCloudinary(file);
      setQuickDress((prev) => ({ ...prev, imageUrl: res.url }));
      toast.success('Dress photo uploaded');
    } catch (err) {
      console.error(err);
      toast.error('Dress photo upload failed');
    } finally {
      setUploadingDressImg(false);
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
          displayOrder: parseInt(formData.displayOrder, 10) || 0,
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

  const toggleProductSelection = (productId) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleSaveFestivalDresses = async () => {
    if (!dressModalFestival) return;
    setSavingDresses(true);
    try {
      await updateAdminFestivalProducts(dressModalFestival.id, selectedProductIds);
      toast.success(`Updated dresses for ${dressModalFestival.name}`);
      setDressModalFestival(null);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update festival dresses');
    } finally {
      setSavingDresses(false);
    }
  };

  const handleQuickCreateDress = async (e) => {
    e.preventDefault();
    if (!dressModalFestival) return;
    if (!quickDress.name.trim() || !quickDress.basePrice || !quickDress.categoryId) {
      toast.error('Dress name, category, and price are required');
      return;
    }

    setSavingDresses(true);
    try {
      const defaultColorId = colors[0]?.id;
      const defaultSizeId = sizes[0]?.id;
      const skuCode = (quickDress.sku || `MC-${Date.now().toString().slice(-5)}`).trim().toUpperCase();

      const createdRes = await createAdminProduct({
        name: quickDress.name.trim(),
        sku: skuCode,
        categoryId: quickDress.categoryId,
        basePrice: Number(quickDress.basePrice),
        shortDescription: quickDress.shortDescription?.trim() || `${dressModalFestival.name} Exclusive Couture`,
        status: 'PUBLISHED',
        isNewArrival: Boolean(quickDress.isNewArrival),
        festivalIds: [dressModalFestival.id],
        images: quickDress.imageUrl?.trim()
          ? [{ url: quickDress.imageUrl.trim(), isPrimary: true, displayOrder: 0 }]
          : [],
        variants:
          defaultColorId && defaultSizeId
            ? [{ sku: `${skuCode}-STD`, colorId: defaultColorId, sizeId: defaultSizeId, stock: 10 }]
            : [],
      });

      const createdProduct = createdRes.data || createdRes;
      if (createdProduct?.id) {
        setSelectedProductIds((prev) => [...new Set([...prev, createdProduct.id])]);
      }

      toast.success(`Added dress "${quickDress.name}" to ${dressModalFestival.name}`);
      await fetchData();
      setDressModalTab('assign');
      setQuickDress({
        name: '',
        sku: `MC-FST-${Date.now().toString().slice(-4)}`,
        categoryId: categories[0]?.id || '',
        basePrice: '',
        imageUrl: '',
        shortDescription: '',
        isNewArrival: true,
      });
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Could not create dress');
    } finally {
      setSavingDresses(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = dressSearch.trim().toLowerCase();
    if (!q) return allProducts;
    return allProducts.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q)
    );
  }, [allProducts, dressSearch]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-burgundy">
            Festivals, Dresses &amp; Occasions
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Add new festivals, edit banners &amp; details, and manage curated dresses directly inside each festival.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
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
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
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
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Occasions ({occasions.length})</span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-xl border border-rose-light p-12 text-center text-sm text-[var(--text-muted)]">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-burgundy" />
          Loading curations...
        </div>
      ) : activeTab === 'festivals' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {festivals.map((f) => {
            const assignedDresses = (f.products || []).map((fp) => fp.product).filter(Boolean);
            return (
              <div
                key={f.id}
                className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden flex flex-col group hover:shadow-md transition"
              >
                <div className="relative aspect-[16/9] w-full bg-[var(--bg2)] overflow-hidden">
                  {f.banner ? (
                    <Image
                      src={f.banner}
                      alt={f.name}
                      fill
                      unoptimized={f.banner.startsWith('/uploads')}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)] text-xs">
                      No banner image
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        f.isActive ? 'bg-emerald-600 text-white' : 'bg-stone-700 text-[#D6CFC4]'
                      }`}
                    >
                      {f.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-white/90 text-burgundy">
                      Order: {f.displayOrder ?? 0}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-black/75 text-white">
                      {assignedDresses.length} {assignedDresses.length === 1 ? 'Dress' : 'Dresses'}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-burgundy">{f.name}</h3>
                        <p className="text-xs font-mono text-[var(--text-muted)] mt-0.5">/festival/{f.slug}</p>
                      </div>
                      <Link
                        href={`/festival/${f.slug}`}
                        target="_blank"
                        className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1"
                        title="View on storefront"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                    {f.description && (
                      <p className="text-xs text-[var(--text-secondary)] mt-2 line-clamp-2">{f.description}</p>
                    )}

                    {/* Preview Thumbnails of Assigned Dresses */}
                    <div className="mt-3 pt-3 border-t border-[var(--line)]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1">
                          <Shirt className="w-3.5 h-3.5 text-burgundy" />
                          Festival Dresses ({assignedDresses.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenDressManager(f, 'create')}
                          className="text-xs font-semibold text-burgundy hover:underline"
                        >
                          + Add New Dress
                        </button>
                      </div>
                      {assignedDresses.length > 0 ? (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                          {assignedDresses.slice(0, 5).map((prod) => (
                            <div
                              key={prod.id}
                              title={prod.name}
                              className="relative w-10 h-12 rounded border border-[var(--line)] bg-[var(--bg2)] overflow-hidden shrink-0"
                            >
                              {prod.images?.[0]?.url && (
                                <Image
                                  src={prod.images[0].url}
                                  alt={prod.name}
                                  fill
                                  unoptimized={prod.images[0].url.startsWith('/uploads')}
                                  className="object-cover"
                                  sizes="40px"
                                />
                              )}
                            </div>
                          ))}
                          {assignedDresses.length > 5 && (
                            <span className="text-xs text-[var(--text-muted)] font-medium pl-1">
                              +{assignedDresses.length - 5}
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--text-muted)] italic">No dresses assigned yet.</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-rose-light flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleActive(f)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition ${
                          f.isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-[var(--bg2)] text-[var(--text-secondary)] border-[var(--line)]'
                        }`}
                      >
                        {f.isActive ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDressManager(f, 'assign')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blush/70 text-burgundy border border-rose-light hover:bg-blush transition"
                      >
                        <Shirt className="w-3 h-3" />
                        <span>Manage Dresses</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(f)}
                        className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition"
                        title="Edit Festival"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(f.id)}
                        className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--text-muted)] hover:text-red-600 hover:bg-red-50 transition"
                        title="Delete Festival"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {occasions.map((o) => (
            <div
              key={o.id}
              className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden flex flex-col group hover:shadow-md transition"
            >
              <div className="relative aspect-square w-full bg-[var(--bg2)] overflow-hidden">
                {o.image ? (
                  <Image
                    src={o.image}
                    alt={o.name}
                    fill
                    unoptimized={o.image.startsWith('/uploads')}
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)] text-xs">
                    No image
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-1">
                  <span className="px-2 py-0.5 bg-ink/75 text-white text-xs font-semibold rounded">
                    Order: {o.displayOrder}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      o.isActive ? 'bg-emerald-600 text-white' : 'bg-stone-700 text-[#D6CFC4]'
                    }`}
                  >
                    {o.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-base font-bold text-burgundy">{o.name}</h3>
                  <p className="text-xs font-mono text-[var(--text-muted)] mt-0.5">/occasion/{o.slug}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-rose-light flex items-center justify-between">
                  <button
                    onClick={() => handleToggleActive(o)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition ${
                      o.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-[var(--bg2)] text-[var(--text-secondary)] border-[var(--line)]'
                    }`}
                  >
                    {o.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(o)}
                      className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(o.id)}
                      className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--text-muted)] hover:text-red-600 hover:bg-red-50 transition"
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

      {/* Modal 1: Create / Edit Festival or Occasion */}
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
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Name *</label>
                <input
                  type="text"
                  required
                  placeholder={
                    activeTab === 'festivals' ? 'e.g. Diwali Collection' : 'e.g. Wedding Reception'
                  }
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Custom Slug (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. diwali-collection"
                  value={formData.slug || ''}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full text-xs font-mono px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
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
                    className="flex-1 text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 bg-blush/60 hover:bg-blush border border-rose-light rounded-lg text-xs font-semibold text-burgundy transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? '...' : 'Upload'}</span>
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
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Rich description for SEO and category headers"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              {activeTab === 'festivals' ? (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={formData.startDate || ''}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full text-xs px-2.5 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={formData.endDate || ''}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full text-xs px-2.5 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={formData.displayOrder || '0'}
                      onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                      className="w-full text-xs px-2.5 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.displayOrder || '0'}
                    onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="curationIsActive"
                  checked={Boolean(formData.isActive)}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 text-burgundy accent-burgundy rounded"
                />
                <label htmlFor="curationIsActive" className="text-xs text-[var(--text-secondary)] font-medium">
                  Active and visible in store navigation and homepage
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

      {/* Modal 2: Manage & Add Dresses for Festival */}
      {dressModalFestival && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-ink/55 backdrop-blur-xs"
            onClick={() => setDressModalFestival(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-rose-light max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-rose-light">
              <div>
                <h3 className="font-serif text-xl font-bold text-burgundy">
                  Dresses in {dressModalFestival.name}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Select existing dresses or add a brand-new dress directly to this festival edit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDressModalFestival(null)}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Sub-tabs */}
            <div className="flex items-center justify-between gap-2 pt-3 border-b border-rose-light">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDressModalTab('assign')}
                  className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition ${
                    dressModalTab === 'assign'
                      ? 'border-burgundy text-burgundy'
                      : 'border-transparent text-[var(--text-muted)]'
                  }`}
                >
                  Assign Catalog Dresses ({selectedProductIds.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDressModalTab('create')}
                  className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition ${
                    dressModalTab === 'create'
                      ? 'border-burgundy text-burgundy'
                      : 'border-transparent text-[var(--text-muted)]'
                  }`}
                >
                  + Add New Dress
                </button>
              </div>

              <Link
                href={`/admin/dashboard/products/new?festivalId=${dressModalFestival.id}`}
                className="pb-2 text-xs font-semibold text-burgundy hover:underline flex items-center gap-1"
              >
                <span>Open Full Dress Form</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {dressModalTab === 'assign' ? (
              <>
                <div className="py-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={dressSearch}
                      onChange={(e) => setDressSearch(e.target.value)}
                      placeholder="Search dresses by name, SKU, or category..."
                      className="w-full pl-9 pr-3 py-2 text-xs border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-stone-100 border border-[var(--line)] rounded-xl min-h-[260px] max-h-[380px]">
                  {filteredProducts.length === 0 ? (
                    <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                      No matching dresses found.
                    </div>
                  ) : (
                    filteredProducts.map((prod) => {
                      const isChecked = selectedProductIds.includes(prod.id);
                      const imgUrl = prod.images?.[0]?.url;

                      return (
                        <label
                          key={prod.id}
                          className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${
                            isChecked ? 'bg-blush/35' : 'hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <div
                            onClick={(e) => {
                              e.preventDefault();
                              toggleProductSelection(prod.id);
                            }}
                            className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition ${
                              isChecked
                                ? 'bg-burgundy border-burgundy text-white'
                                : 'border-[var(--line)] bg-white'
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5" />}
                          </div>

                          <div className="relative w-11 h-14 rounded bg-[var(--bg2)] overflow-hidden shrink-0 border border-[var(--line)]">
                            {imgUrl && (
                              <Image
                                src={imgUrl}
                                alt={prod.name}
                                fill
                                unoptimized={imgUrl.startsWith('/uploads')}
                                className="object-cover"
                                sizes="44px"
                              />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{prod.name}</p>
                            <p className="text-xs text-[var(--text-muted)]">
                              {prod.category?.name || 'Couture'} · SKU: {prod.sku} · {formatINR(prod.basePrice)}
                            </p>
                          </div>

                          <Link
                            href={`/admin/dashboard/products/${prod.id}/edit`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] underline"
                          >
                            Edit
                          </Link>
                        </label>
                      );
                    })
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-rose-light">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {selectedProductIds.length} dress(es) selected
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDressModalFestival(null)}
                      className="px-4 py-2 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg2)] rounded-lg hover:bg-[var(--surface-hover)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveFestivalDresses}
                      disabled={savingDresses}
                      className="px-5 py-2 text-xs font-semibold text-white bg-burgundy rounded-lg hover:bg-deep-rose transition disabled:opacity-50"
                    >
                      {savingDresses ? 'Saving...' : 'Save Festival Dresses'}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <form onSubmit={handleQuickCreateDress} className="mt-4 space-y-4 overflow-y-auto pr-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                      Dress Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Royal Gold Silk Anarkali"
                      value={quickDress.name}
                      onChange={(e) => setQuickDress((p) => ({ ...p, name: e.target.value }))}
                      className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                      SKU Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={quickDress.sku}
                      onChange={(e) => setQuickDress((p) => ({ ...p, sku: e.target.value.toUpperCase() }))}
                      className="w-full text-xs font-mono px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                      Category *
                    </label>
                    <select
                      required
                      value={quickDress.categoryId}
                      onChange={(e) => setQuickDress((p) => ({ ...p, categoryId: e.target.value }))}
                      className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                      Price (INR) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 18999"
                      value={quickDress.basePrice}
                      onChange={(e) => setQuickDress((p) => ({ ...p, basePrice: e.target.value }))}
                      className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Dress Photo (Upload or URL)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://... or /uploads/..."
                      value={quickDress.imageUrl}
                      onChange={(e) => setQuickDress((p) => ({ ...p, imageUrl: e.target.value }))}
                      className="flex-1 text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 bg-blush/60 hover:bg-blush border border-rose-light rounded-lg text-xs font-semibold text-burgundy transition">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingDressImg ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleUploadDressImage}
                        disabled={uploadingDressImg}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Short Description
                  </label>
                  <input
                    type="text"
                    placeholder="Hand-embroidered silk & zari ensemble"
                    value={quickDress.shortDescription}
                    onChange={(e) => setQuickDress((p) => ({ ...p, shortDescription: e.target.value }))}
                    className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={quickDress.isNewArrival}
                    onChange={(e) => setQuickDress((p) => ({ ...p, isNewArrival: e.target.checked }))}
                    className="w-4 h-4 accent-burgundy"
                  />
                  <span>Also mark as New Arrival</span>
                </label>

                <div className="flex justify-end gap-2 pt-3 border-t border-rose-light">
                  <button
                    type="button"
                    onClick={() => setDressModalTab('assign')}
                    className="px-4 py-2 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg2)] rounded-lg"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={savingDresses || uploadingDressImg}
                    className="px-5 py-2 text-xs font-semibold text-white bg-burgundy rounded-lg hover:bg-deep-rose transition disabled:opacity-50"
                  >
                    {savingDresses ? 'Creating...' : `Create Dress & Add to ${dressModalFestival.name}`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
