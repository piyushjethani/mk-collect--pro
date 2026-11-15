'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Star,
  ExternalLink,
  Layers,
  Palette,
  Tag,
  DollarSign,
  Info,
} from 'lucide-react';
import {
  getAdminCategories,
  getAdminColors,
  getAdminSizes,
  getAdminFestivals,
  getAdminOccasions,
  createAdminProduct,
  updateAdminProduct,
  uploadToCloudinary,
} from '@/services/admin.service';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

export default function ProductForm({ initialData = null, isEdit = false }) {
  const router = useRouter();

  // Reference metadata
  const [categories, setCategories] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [festivals, setFestivals] = useState([]);
  const [occasions, setOccasions] = useState([]);

  // Active Tab: 'basic' | 'artisan' | 'pricing' | 'media' | 'variants'
  const [activeTab, setActiveTab] = useState('basic');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Form Fields
  const [name, setName] = useState(initialData?.name || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [sku, setSku] = useState(initialData?.sku || '');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || '');
  const [subcategoryId, setSubcategoryId] = useState(initialData?.subcategoryId || '');
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription || '');
  const [description, setDescription] = useState(initialData?.description || '');

  // Artisan & Specs
  const [fabric, setFabric] = useState(initialData?.fabric || '');
  const [embroidery, setEmbroidery] = useState(initialData?.embroidery || '');
  const [careInstructions, setCareInstructions] = useState(
    initialData?.careInstructions || 'Dry clean only. Store in protective muslin.'
  );
  const [selectedOccasionIds, setSelectedOccasionIds] = useState(
    initialData?.occasions?.map((o) => o.occasionId || o.occasion?.id) || []
  );
  const [selectedFestivalIds, setSelectedFestivalIds] = useState(
    initialData?.festivals?.map((f) => f.festivalId || f.festival?.id) || []
  );

  // Pricing & Status
  const [basePrice, setBasePrice] = useState(initialData?.basePrice || '');
  const [mrp, setMrp] = useState(initialData?.mrp || '');
  const [discountType, setDiscountType] = useState(initialData?.discountType || 'NONE');
  const [discountValue, setDiscountValue] = useState(initialData?.discountValue || 0);
  const [status, setStatus] = useState(initialData?.status || 'PUBLISHED');
  const [isNew, setIsNew] = useState(initialData?.isNew || initialData?.isNewArrival || false);
  const [isTrending, setIsTrending] = useState(initialData?.isTrending || false);
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);

  // Media
  const [images, setImages] = useState(
    initialData?.images?.map((img) => ({
      url: img.url,
      altText: img.altText || '',
      colorId: img.colorId || null,
      isPrimary: Boolean(img.isPrimary),
      displayOrder: img.displayOrder || 0,
    })) || []
  );
  const [manualImageUrl, setManualImageUrl] = useState('');

  // Variants Matrix
  const [variants, setVariants] = useState(
    initialData?.variants?.map((v) => ({
      sku: v.sku,
      colorId: v.colorId || '',
      sizeId: v.sizeId || '',
      stock: v.stock !== undefined ? v.stock : 5,
      priceOverride: v.priceOverride || '',
    })) || [
      { sku: '', colorId: '', sizeId: '', stock: 5, priceOverride: '' },
    ]
  );

  // Load Metadata
  useEffect(() => {
    async function fetchMeta() {
      try {
        const [cats, cols, szs, fsts, occs] = await Promise.all([
          getAdminCategories(),
          getAdminColors(),
          getAdminSizes(),
          getAdminFestivals(),
          getAdminOccasions(),
        ]);
        setCategories(cats || []);
        setColors(cols || []);
        setSizes(szs || []);
        setFestivals(fsts || []);
        setOccasions(occs || []);

        if (!categoryId && cats && cats.length > 0) {
          setCategoryId(cats[0].id);
        }
      } catch (err) {
        console.error('Failed to load catalog metadata:', err);
      }
    }
    fetchMeta();
  }, [categoryId]);

  // Handle direct Cloudinary upload
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadPromises = files.map((file) => uploadToCloudinary(file));
      const results = await Promise.all(uploadPromises);

      const newImages = results.map((res, idx) => ({
        url: res.url,
        altText: `${name || 'Product'} view`,
        colorId: null,
        isPrimary: images.length === 0 && idx === 0,
        displayOrder: images.length + idx,
      }));

      setImages([...images, ...newImages]);
      const hasLocalFallback = results.some((r) => r.provider === 'local');
      if (hasLocalFallback) {
        toast.info(
          `Uploaded ${results.length} image(s) to local storage. (To save directly to Cloudinary, check your Cloud Name in Cloudinary console)`,
          { duration: 6000 }
        );
      } else {
        toast.success(`Uploaded ${results.length} images to Cloudinary successfully!`);
      }
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      toast.error('Upload failed. Please check Cloudinary configuration.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleAddManualImage = () => {
    if (!manualImageUrl.trim()) return;
    setImages([
      ...images,
      {
        url: manualImageUrl.trim(),
        altText: `${name || 'Product'} view`,
        colorId: null,
        isPrimary: images.length === 0,
        displayOrder: images.length,
      },
    ]);
    setManualImageUrl('');
    toast.info('Image added to gallery');
  };

  const handleSetPrimaryImage = (index) => {
    const updated = images.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }));
    setImages(updated);
  };

  const handleRemoveImage = (index) => {
    const updated = images.filter((_, i) => i !== index);
    if (updated.length > 0 && !updated.some((img) => img.isPrimary)) {
      updated[0].isPrimary = true;
    }
    setImages(updated);
  };

  // Variants handlers
  const handleAddVariant = () => {
    const nextSku = sku ? `${sku}-${variants.length + 1}` : '';
    setVariants([
      ...variants,
      { sku: nextSku, colorId: colors[0]?.id || '', sizeId: sizes[0]?.id || '', stock: 5, priceOverride: '' },
    ]);
  };

  const handleUpdateVariant = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const handleRemoveVariant = (index) => {
    if (variants.length <= 1) {
      toast.warning('At least one variant is required.');
      return;
    }
    setVariants(variants.filter((_, i) => i !== index));
  };

  // Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Please enter a product name');
      setActiveTab('basic');
      return;
    }
    if (!sku.trim()) {
      toast.error('Please enter a unique SKU code');
      setActiveTab('basic');
      return;
    }
    if (!categoryId) {
      toast.error('Please select a category');
      setActiveTab('basic');
      return;
    }
    if (!basePrice || isNaN(basePrice) || parseFloat(basePrice) <= 0) {
      toast.error('Please enter a valid base price');
      setActiveTab('pricing');
      return;
    }
    if (images.length === 0) {
      toast.error('Please add at least one image');
      setActiveTab('media');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || undefined,
        sku: sku.trim().toUpperCase(),
        categoryId,
        subcategoryId: subcategoryId || null,
        shortDescription: shortDescription.trim() || null,
        description: description.trim() || null,
        fabric: fabric.trim() || null,
        embroidery: embroidery.trim() || null,
        careInstructions: careInstructions.trim() || null,
        basePrice: parseFloat(basePrice),
        discountType,
        discountValue: parseFloat(discountValue) || 0,
        status,
        isNew: Boolean(isNew),
        isTrending: Boolean(isTrending),
        isFeatured: Boolean(isFeatured),
        images,
        variants: variants.map((v, i) => ({
          sku: v.sku.trim() || `${sku.toUpperCase()}-${i + 1}`,
          colorId: v.colorId || null,
          sizeId: v.sizeId || null,
          stock: parseInt(v.stock, 10) || 0,
          priceOverride: v.priceOverride ? parseFloat(v.priceOverride) : null,
        })),
        occasionIds: selectedOccasionIds,
        festivalIds: selectedFestivalIds,
      };

      if (isEdit && initialData?.id) {
        await updateAdminProduct(initialData.id, payload);
        toast.success(`Product "${name}" updated successfully!`);
      } else {
        await createAdminProduct(payload);
        toast.success(`Product "${name}" created successfully!`);
      }

      router.push('/admin/dashboard/products');
    } catch (err) {
      console.error('Failed to save product:', err);
      toast.error(err.message || 'Failed to save product');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-rose-light/70">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/dashboard/products"
            className="p-2 rounded-xl bg-white border border-rose-light text-deep-rose hover:text-burgundy hover:bg-blush/30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-burgundy">
              {isEdit ? `Edit: ${name || 'Product'}` : 'Create New Luxury Ensemble'}
            </h1>
            <p className="text-xs text-ink/70">
              Configure bridal couture specs, Cloudinary imagery, and variant sizing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isEdit && initialData?.slug && (
            <Link
              href={`/product/${initialData.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-light bg-white text-xs font-semibold text-deep-rose hover:text-burgundy transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View on Store</span>
            </Link>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/60 text-white text-xs sm:text-sm font-semibold transition-all shadow-md hover:shadow-lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Product...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-champagne" />
                <span>{isEdit ? 'Update Product' : 'Publish Product'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex overflow-x-auto gap-2 p-1 bg-white border border-rose-light rounded-2xl shadow-sm">
        {[
          { key: 'basic', label: '1. Basic Info', icon: Info },
          { key: 'artisan', label: '2. Artisan & Fabric', icon: Palette },
          { key: 'pricing', label: '3. Pricing & Badges', icon: DollarSign },
          { key: 'media', label: '4. Imagery & Media', icon: Sparkles },
          { key: 'variants', label: '5. Sizing & Inventory', icon: Layers },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-burgundy text-white shadow-sm'
                  : 'text-deep-rose/80 hover:bg-blush/40 hover:text-burgundy'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Basic Info */}
      {activeTab === 'basic' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-light shadow-sm space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Product Title / Ensemble Name <span className="text-burgundy">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!isEdit && !slug) {
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/(^-|-$)+/g, '')
                    );
                  }
                }}
                placeholder="e.g. Royal Maroon Velvet Bridal Lehenga"
                required
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Product SKU Code <span className="text-burgundy">*</span>
              </label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                placeholder="e.g. MC-LEH-002"
                required
                className="w-full px-4 py-2.5 text-xs sm:text-sm font-mono uppercase rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                URL Slug <span className="text-deep-rose/60">(auto-generated)</span>
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="royal-maroon-velvet-bridal-lehenga"
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Boutique Category <span className="text-burgundy">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Subcategory <span className="text-deep-rose/60">(Optional)</span>
              </label>
              <select
                value={subcategoryId}
                onChange={(e) => setSubcategoryId(e.target.value)}
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              >
                <option value="">None / General</option>
                {categories
                  .find((c) => c.id === categoryId)
                  ?.subcategories?.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Short Teaser Description
              </label>
              <input
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="e.g. Exquisite hand-embroidered velvet lehenga set with dual dupatta"
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Full Ensemble Description & Craft Story
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail the handloom craftsmanship, zardozi needlework, border finishing, and royal inspiration..."
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Artisan & Fabric */}
      {activeTab === 'artisan' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-light shadow-sm space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Primary Fabric Material
              </label>
              <input
                type="text"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                placeholder="e.g. Pure Silk Velvet / Organza Tissue"
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Needlework & Embroidery
              </label>
              <input
                type="text"
                value={embroidery}
                onChange={(e) => setEmbroidery(e.target.value)}
                placeholder="e.g. Hand Zardozi with Swarovski & Dabka Work"
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Care Instructions & Preservation
              </label>
              <input
                type="text"
                value={careInstructions}
                onChange={(e) => setCareInstructions(e.target.value)}
                placeholder="e.g. Dry clean only. Preserve wrapped in muslin pouch."
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>

            {/* Occasion Tags */}
            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-2">
                Occasion Wear Links
              </label>
              <div className="flex flex-wrap gap-2">
                {occasions.map((occ) => {
                  const isSelected = selectedOccasionIds.includes(occ.id);
                  return (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setSelectedOccasionIds(selectedOccasionIds.filter((id) => id !== occ.id));
                        } else {
                          setSelectedOccasionIds([...selectedOccasionIds, occ.id]);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        isSelected
                          ? 'bg-burgundy text-white font-semibold'
                          : 'bg-blush/40 text-deep-rose hover:bg-blush'
                      }`}
                    >
                      {occ.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Festival Tags */}
            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-2">
                Festival Special Links
              </label>
              <div className="flex flex-wrap gap-2">
                {festivals.map((fest) => {
                  const isSelected = selectedFestivalIds.includes(fest.id);
                  return (
                    <button
                      key={fest.id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setSelectedFestivalIds(selectedFestivalIds.filter((id) => id !== fest.id));
                        } else {
                          setSelectedFestivalIds([...selectedFestivalIds, fest.id]);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        isSelected
                          ? 'bg-burgundy text-white font-semibold'
                          : 'bg-blush/40 text-deep-rose hover:bg-blush'
                      }`}
                    >
                      {fest.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Pricing & Badges */}
      {activeTab === 'pricing' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-light shadow-sm space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Base Selling Price (₹ INR) <span className="text-burgundy">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-deep-rose">
                  ₹
                </span>
                <input
                  type="number"
                  min={1}
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  placeholder="145000"
                  required
                  className="w-full pl-8 pr-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                MRP / Comparative Price (₹ INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-deep-rose">
                  ₹
                </span>
                <input
                  type="number"
                  value={mrp}
                  onChange={(e) => setMrp(e.target.value)}
                  placeholder="175000"
                  className="w-full pl-8 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-deep-rose mb-1.5">
                Publication Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-semibold text-burgundy"
              >
                <option value="PUBLISHED">Published (Visible on Live Store)</option>
                <option value="DRAFT">Draft (Hidden in Admin Only)</option>
              </select>
            </div>
          </div>

          {/* Badges Checklist */}
          <div className="pt-4 border-t border-rose-light/50">
            <h3 className="text-xs font-bold text-deep-rose uppercase tracking-wider mb-3">
              Merchandising Badges
            </h3>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer bg-blush/20 px-3.5 py-2 rounded-xl border border-rose-light">
                <input
                  type="checkbox"
                  checked={isNew}
                  onChange={(e) => setIsNew(e.target.checked)}
                  className="rounded text-burgundy focus:ring-burgundy"
                />
                <span>&quot;New Arrival&quot; Ribbon</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer bg-blush/20 px-3.5 py-2 rounded-xl border border-rose-light">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                  className="rounded text-burgundy focus:ring-burgundy"
                />
                <span>&quot;Trending&quot; Gold Badge</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer bg-blush/20 px-3.5 py-2 rounded-xl border border-rose-light">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded text-burgundy focus:ring-burgundy"
                />
                <span>Homepage Hero Showcase</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Imagery & Media */}
      {activeTab === 'media' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-light shadow-sm space-y-6">
          <div>
            <h3 className="font-serif text-base font-bold text-burgundy">
              Ensemble Gallery (Cloudinary Signed Direct Upload)
            </h3>
            <p className="text-xs text-ink/70 mt-0.5">
              Upload 3:4 portrait luxury images. The first or starred image is used as the primary catalog thumbnail.
            </p>
          </div>

          {/* Cloudinary Upload Dropzone */}
          <div className="border-2 border-dashed border-rose-light hover:border-burgundy rounded-2xl p-6 text-center transition-colors bg-blush/10">
            <input
              type="file"
              id="file-upload"
              multiple
              accept="image/*,video/*"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isUploading}
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center justify-center gap-2"
            >
              <div className="w-12 h-12 rounded-full bg-blush flex items-center justify-center text-burgundy shadow-sm">
                {isUploading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <Upload className="w-6 h-6" />
                )}
              </div>
              <span className="text-xs font-bold text-burgundy">
                {isUploading ? 'Signing & Uploading to Cloudinary...' : 'Click to Upload Images or Videos'}
              </span>
              <span className="text-[11px] text-deep-rose/60">
                Direct signed upload to Cloudinary cloud &ldquo;muskancollection&rdquo;
              </span>
            </label>
          </div>

          {/* Image URL fallback */}
          <div className="flex gap-2">
            <input
              type="text"
              value={manualImageUrl}
              onChange={(e) => setManualImageUrl(e.target.value)}
              placeholder="Or paste image URL (e.g. /uploads/... or https://...)"
              className="flex-1 px-4 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddManualImage}
              className="px-4 py-2 rounded-xl bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold transition-colors"
            >
              Add URL
            </button>
          </div>

          {/* Image Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {images.map((img, idx) => (
              <div
                key={idx}
                className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 bg-blush/20 group ${
                  img.isPrimary ? 'border-burgundy shadow-md ring-2 ring-champagne' : 'border-rose-light'
                }`}
              >
                <Image src={img.url} alt={img.altText || 'Product'} fill className="object-cover" />

                {/* Primary Tag */}
                {img.isPrimary && (
                  <span className="absolute top-1.5 left-1.5 bg-burgundy text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider z-10">
                    Primary
                  </span>
                )}

                {/* Actions overlay */}
                <div className="absolute inset-0 bg-ink/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSetPrimaryImage(idx)}
                    className="p-1.5 rounded-full bg-white text-burgundy hover:bg-champagne hover:text-ink transition-colors"
                    title="Set as Primary"
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="p-1.5 rounded-full bg-white text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                    title="Remove Image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Sizing & Inventory */}
      {activeTab === 'variants' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-light shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-base font-bold text-burgundy">
                Multi-Variant Sizing & Stock Matrix
              </h3>
              <p className="text-xs text-ink/70 mt-0.5">
                Define available sizes, color swatches, individual SKU codes, and stock quantities.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddVariant}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Variant
            </button>
          </div>

          <div className="space-y-3">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-xl border border-rose-light bg-blush/10 items-center"
              >
                {/* Color */}
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-bold text-deep-rose uppercase mb-1">
                    Color Swatch
                  </label>
                  <select
                    value={v.colorId}
                    onChange={(e) => handleUpdateVariant(idx, 'colorId', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-rose-light bg-white focus:outline-none"
                  >
                    <option value="">No Color Assigned</option>
                    {colors.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Size */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-deep-rose uppercase mb-1">
                    Size
                  </label>
                  <select
                    value={v.sizeId}
                    onChange={(e) => handleUpdateVariant(idx, 'sizeId', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-rose-light bg-white focus:outline-none font-bold"
                  >
                    <option value="">Select Size</option>
                    {sizes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Variant SKU */}
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-bold text-deep-rose uppercase mb-1">
                    Variant SKU
                  </label>
                  <input
                    type="text"
                    value={v.sku}
                    onChange={(e) => handleUpdateVariant(idx, 'sku', e.target.value)}
                    placeholder="e.g. MC-LEH-002-M"
                    className="w-full px-2.5 py-1.5 text-xs font-mono uppercase rounded-lg border border-rose-light bg-white focus:outline-none"
                  />
                </div>

                {/* Stock Units */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-deep-rose uppercase mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={v.stock}
                    onChange={(e) => handleUpdateVariant(idx, 'stock', parseInt(e.target.value, 10) || 0)}
                    className="w-full px-2.5 py-1.5 text-xs font-bold text-burgundy rounded-lg border border-rose-light bg-white focus:outline-none"
                  />
                </div>

                {/* Delete Variant */}
                <div className="sm:col-span-2 flex items-center justify-end pt-4 sm:pt-0">
                  <button
                    type="button"
                    onClick={() => handleRemoveVariant(idx)}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                    title="Remove variant"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}