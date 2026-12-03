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
  Video,
  Film,
  Play,
  Check,
  X,
} from 'lucide-react';
import {
  getAdminCategories,
  getAdminColors,
  createAdminColor,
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
  const [hsnCode, setHsnCode] = useState(initialData?.hsnCode || '6204');
  const [gstRate, setGstRate] = useState(
    initialData?.gstRate !== undefined && initialData?.gstRate !== null ? String(initialData.gstRate) : '5'
  );
  const [status, setStatus] = useState(initialData?.status || 'PUBLISHED');
  const [isNew, setIsNew] = useState(initialData?.isNew || initialData?.isNewArrival || false);
  const [isTrending, setIsTrending] = useState(initialData?.isTrending || false);
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);

  const MAX_IMAGES = 5;

  // Media: Images (Max 5)
  const [images, setImages] = useState(
    initialData?.images?.slice(0, 5).map((img) => ({
      url: img.url,
      altText: img.altText || '',
      colorId: img.colorId || null,
      isPrimary: Boolean(img.isPrimary),
      displayOrder: img.displayOrder || 0,
    })) || []
  );
  const [manualImageUrl, setManualImageUrl] = useState('');

  // Media: Product Video (1 Option)
  const [productVideo, setProductVideo] = useState(
    initialData?.videos?.[0]
      ? {
          url: initialData.videos[0].url,
          thumbnail: initialData.videos[0].thumbnail || '',
          title: initialData.videos[0].title || '',
        }
      : null
  );
  const [manualVideoUrl, setManualVideoUrl] = useState('');
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);

  // Manual Color Creation Modal State
  const [isAddColorModalOpen, setIsAddColorModalOpen] = useState(false);
  const [targetVariantIndex, setTargetVariantIndex] = useState(null);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#008080');
  const [isCreatingColor, setIsCreatingColor] = useState(false);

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

        if (!isEdit && typeof window !== 'undefined') {
          const urlFestivalId = new URLSearchParams(window.location.search).get('festivalId');
          if (urlFestivalId) {
            setSelectedFestivalIds((prev) =>
              prev.includes(urlFestivalId) ? prev : [...prev, urlFestivalId]
            );
          }
        }
      } catch (err) {
        console.error('Failed to load catalog metadata:', err);
      }
    }
    fetchMeta();
  }, [categoryId]);

  // Handle direct Cloudinary upload for images (Enforce Max 5 Images)
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (images.length >= MAX_IMAGES) {
      toast.warning(`Maximum ${MAX_IMAGES} images allowed per product. Please remove an image before uploading more.`);
      e.target.value = '';
      return;
    }

    const remainingSlots = MAX_IMAGES - images.length;
    const filesToUpload = files.slice(0, remainingSlots);

    if (files.length > remainingSlots) {
      toast.info(`Uploading first ${remainingSlots} image(s). Only ${MAX_IMAGES} images allowed per product.`);
    }

    setIsUploading(true);
    try {
      const uploadPromises = filesToUpload.map((file) => uploadToCloudinary(file));
      const results = await Promise.all(uploadPromises);

      const newImages = results.map((res, idx) => ({
        url: res.url,
        altText: `${name || 'Product'} view`,
        colorId: null,
        isPrimary: images.length === 0 && idx === 0,
        displayOrder: images.length + idx,
      }));

      setImages((prev) => [...prev, ...newImages].slice(0, MAX_IMAGES));
      const hasLocalFallback = results.some((r) => r.provider === 'local');
      if (hasLocalFallback) {
        toast.info(
          `Uploaded ${results.length} image(s) to local storage. (To save directly to Cloudinary, check your Cloud Name in Cloudinary console)`,
          { duration: 6000 }
        );
      } else {
        toast.success(`Uploaded ${results.length} image(s) to gallery successfully!`);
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
    if (images.length >= MAX_IMAGES) {
      toast.warning(`Maximum ${MAX_IMAGES} images allowed per product. Please remove an image first.`);
      return;
    }
    setImages((prev) => [
      ...prev,
      {
        url: manualImageUrl.trim(),
        altText: `${name || 'Product'} view`,
        colorId: null,
        isPrimary: prev.length === 0,
        displayOrder: prev.length,
      },
    ].slice(0, MAX_IMAGES));
    setManualImageUrl('');
    toast.info('Image added to gallery');
  };

  // Video Handlers (Enforce Max 1 Video Option)
  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingVideo(true);
    try {
      const res = await uploadToCloudinary(file);
      setProductVideo({
        url: res.url,
        thumbnail: '',
        title: `${name || 'Product'} Video`,
      });
      toast.success('Product video uploaded successfully!');
    } catch (err) {
      console.error('Video upload error:', err);
      toast.error('Video upload failed. Please try again or paste a video URL.');
    } finally {
      setIsUploadingVideo(false);
      e.target.value = '';
    }
  };

  const handleAddManualVideo = () => {
    if (!manualVideoUrl.trim()) return;
    setProductVideo({
      url: manualVideoUrl.trim(),
      thumbnail: '',
      title: `${name || 'Product'} Video`,
    });
    setManualVideoUrl('');
    toast.info('Product video link attached');
  };

  const handleRemoveVideo = () => {
    setProductVideo(null);
    toast.info('Product video removed');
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

  // Handle manual creation of a new color type
  const handleCreateColor = async (e) => {
    if (e) e.preventDefault();
    if (!newColorName.trim()) {
      toast.error('Please enter a color name (e.g. Teal Blue, Peach, Rust Orange)');
      return;
    }

    let formattedHex = newColorHex.trim();
    if (!formattedHex.startsWith('#')) {
      formattedHex = '#' + formattedHex;
    }
    if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(formattedHex)) {
      toast.error('Please enter a valid hex color code (e.g. #008080 or #B76E79)');
      return;
    }

    setIsCreatingColor(true);
    try {
      const created = await createAdminColor({
        name: newColorName.trim(),
        hex: formattedHex,
      });

      toast.success(`Color "${created.name}" created and added to palette!`);

      // Add to local colors list if not already present
      setColors((prev) => {
        if (prev.some((c) => c.id === created.id || c.name.toLowerCase() === created.name.toLowerCase())) {
          return prev;
        }
        return [...prev, created];
      });

      // Auto-assign to the variant row that triggered the modal
      if (targetVariantIndex !== null && targetVariantIndex >= 0 && targetVariantIndex < variants.length) {
        handleUpdateVariant(targetVariantIndex, 'colorId', created.id);
      }

      setIsAddColorModalOpen(false);
      setNewColorName('');
      setNewColorHex('#008080');
      setTargetVariantIndex(null);
    } catch (err) {
      console.error('Failed to create color:', err);
      toast.error(err.response?.data?.message || err.message || 'Failed to create color');
    } finally {
      setIsCreatingColor(false);
    }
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
        hsnCode: hsnCode.trim() || '6204',
        gstRate: parseFloat(gstRate) || 0,
        status,
        isNew: Boolean(isNew),
        isTrending: Boolean(isTrending),
        isFeatured: Boolean(isFeatured),
        images: images.slice(0, MAX_IMAGES),
        videos: productVideo
          ? [
              {
                url: productVideo.url,
                thumbnail: productVideo.thumbnail || null,
                title: productVideo.title || `${name.trim()} Video`,
                displayOrder: 0,
              },
            ]
          : [],
        videoUrl: productVideo?.url || null,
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
            className="p-2 rounded-xl bg-white border border-rose-light text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-blush/30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-burgundy">
              {isEdit ? `Edit: ${name || 'Product'}` : 'Create New Luxury Ensemble'}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Configure bridal couture specs, Cloudinary imagery, and variant sizing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isEdit && initialData?.slug && (
            <Link
              href={`/product/${initialData.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-light bg-white text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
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
                  : 'text-[var(--text-secondary)] hover:bg-blush/40 hover:text-[var(--text-primary)]'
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                URL Slug <span className="text-[var(--text-muted)]">(auto-generated)</span>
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Subcategory <span className="text-[var(--text-muted)]">(Optional)</span>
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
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
                          : 'bg-blush/40 text-[var(--text-secondary)] hover:bg-blush'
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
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
                          : 'bg-blush/40 text-[var(--text-secondary)] hover:bg-blush'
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Base Selling Price (₹ INR) <span className="text-burgundy">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-secondary)]">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                MRP / Comparative Price (₹ INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-secondary)]">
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
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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

          {/* GST Tax Classification */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-rose-light/50">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                HSN / SAC Code (Women&apos;s Apparel)
              </label>
              <input
                type="text"
                maxLength={12}
                value={hsnCode}
                onChange={(e) => setHsnCode(e.target.value)}
                placeholder="6204"
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                GST Slab % (Price Inclusive)
              </label>
              <select
                value={gstRate}
                onChange={(e) => setGstRate(e.target.value)}
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-semibold"
              >
                <option value="0">0% GST (Exempted)</option>
                <option value="5">5% GST (Apparel / Ethnic Wear)</option>
                <option value="12">12% GST</option>
                <option value="18">18% GST (Embroidered / Designer Luxury)</option>
              </select>
            </div>
          </div>

          {/* Badges Checklist */}
          <div className="pt-4 border-t border-rose-light/50">
            <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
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

      {/* Tab 4: Imagery & Media (Enforce Max 5 Images & 1 Video Option) */}
      {activeTab === 'media' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-light shadow-sm space-y-8">
          {/* Section A: Images Gallery (Max 5 Images) */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-rose-light/60">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-base font-bold text-burgundy">
                    Ensemble Gallery (Max 5 Images)
                  </h3>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      images.length >= MAX_IMAGES
                        ? 'bg-burgundy text-white border-burgundy'
                        : 'bg-blush text-burgundy border-rose-light'
                    }`}
                  >
                    {images.length} / {MAX_IMAGES} {images.length >= MAX_IMAGES ? '(Limit Reached)' : 'Images'}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Upload up to 5 luxury portrait views (3:4 aspect ratio). Star an image to set it as the primary catalog thumbnail.
                </p>
              </div>
            </div>

            {/* Image Dropzone (Disabled when 5 images reached) */}
            {images.length >= MAX_IMAGES ? (
              <div className="rounded-2xl p-4 bg-blush/20 border border-rose-light text-center">
                <p className="text-xs font-semibold text-burgundy">
                  ✓ Maximum 5 images limit reached for this product.
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  To upload or attach a different image, click the trash icon on one of the existing images below.
                </p>
              </div>
            ) : (
              <div className="border-2 border-dashed border-rose-light hover:border-burgundy rounded-2xl p-6 text-center transition-colors bg-blush/10">
                <input
                  type="file"
                  id="file-upload"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={isUploading || images.length >= MAX_IMAGES}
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
                    {isUploading
                      ? 'Signing & Uploading to Cloudinary...'
                      : `Click to Upload Images (${MAX_IMAGES - images.length} slot${
                          MAX_IMAGES - images.length > 1 ? 's' : ''
                        } remaining)`}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    Direct signed upload to Cloudinary or local storage (Max {MAX_IMAGES} photos)
                  </span>
                </label>
              </div>
            )}

            {/* Image URL fallback */}
            <div className="flex gap-2">
              <input
                type="text"
                disabled={images.length >= MAX_IMAGES}
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder={
                  images.length >= MAX_IMAGES
                    ? 'Maximum 5 images reached (remove an image below to add another)'
                    : 'Or paste image URL (e.g. /uploads/... or https://...)'
                }
                className="flex-1 px-4 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none disabled:bg-[var(--bg2)] disabled:cursor-not-allowed"
              />
              <button
                type="button"
                disabled={images.length >= MAX_IMAGES}
                onClick={handleAddManualImage}
                className="px-4 py-2 rounded-xl bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Image
              </button>
            </div>

            {/* Image Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pt-2">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 bg-blush/20 group ${
                      img.isPrimary
                        ? 'border-burgundy shadow-md ring-2 ring-champagne'
                        : 'border-rose-light'
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.altText || `Product view ${idx + 1}`}
                      fill
                      className="object-cover"
                    />

                    {/* Primary Badge & Index */}
                    <div className="absolute top-1.5 left-1.5 flex items-center gap-1 z-10">
                      <span className="bg-ink/75 text-white text-xs font-bold px-1.5 py-0.5 rounded-md">
                        #{idx + 1}
                      </span>
                      {img.isPrimary && (
                        <span className="bg-burgundy text-white text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                          Primary
                        </span>
                      )}
                    </div>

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
            )}
          </div>

          {/* Section B: Product Video (1 Video Option) */}
          <div className="space-y-4 pt-6 border-t border-rose-light/70">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-rose-light/60">
              <div>
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-burgundy" />
                  <h3 className="font-serif text-base font-bold text-burgundy">
                    Product Video (1 Video Option)
                  </h3>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      productVideo
                        ? 'bg-burgundy text-white border-burgundy'
                        : 'bg-blush text-burgundy border-rose-light'
                    }`}
                  >
                    {productVideo ? '1 / 1 Video Attached' : '0 / 1 Video Attached'}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Attach 1 video to showcase fabric sheen, movement, silhouette drape, and twirl (Upload MP4/WebM or enter video URL).
                </p>
              </div>
            </div>

            {productVideo ? (
              /* Attached Video Preview Card */
              <div className="p-4 rounded-2xl border border-rose-light bg-blush/10 space-y-3">
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  <div className="w-full md:w-72 aspect-video rounded-xl overflow-hidden bg-black relative border border-rose-light shadow-xs shrink-0">
                    <video
                      src={productVideo.url}
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-green-100 text-green-800">
                        Active Video
                      </span>
                      <span className="text-xs font-semibold text-burgundy truncate">
                        {productVideo.title || `${name || 'Product'} Video`}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] break-all font-mono bg-white/70 p-2 rounded-lg border border-rose-light/60">
                      {productVideo.url}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleRemoveVideo}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Video</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Video Upload & URL Input */
              <div className="space-y-3">
                <div className="border-2 border-dashed border-rose-light hover:border-burgundy rounded-2xl p-6 text-center transition-colors bg-blush/10">
                  <input
                    type="file"
                    id="video-upload"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="hidden"
                    disabled={isUploadingVideo}
                  />
                  <label
                    htmlFor="video-upload"
                    className="cursor-pointer flex flex-col items-center justify-center gap-2"
                  >
                    <div className="w-12 h-12 rounded-full bg-blush flex items-center justify-center text-burgundy shadow-sm">
                      {isUploadingVideo ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        <Film className="w-6 h-6" />
                      )}
                    </div>
                    <span className="text-xs font-bold text-burgundy">
                      {isUploadingVideo
                        ? 'Uploading Video...'
                        : 'Click to Upload 1 Product Video (MP4, WebM, MOV)'}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      Demonstrate real drape and motion in the storefront gallery
                    </span>
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualVideoUrl}
                    onChange={(e) => setManualVideoUrl(e.target.value)}
                    placeholder="Or paste video URL (e.g. /uploads/... or https://...)"
                    className="flex-1 px-4 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualVideo}
                    className="px-4 py-2 rounded-xl bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold transition-colors"
                  >
                    Attach Video
                  </button>
                </div>
              </div>
            )}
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
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Define available sizes, color swatches, individual SKU codes, and stock quantities.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTargetVariantIndex(null);
                  setIsAddColorModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-rose-light bg-blush/40 hover:bg-blush text-burgundy text-xs font-semibold transition-colors shadow-xs"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>+ Add Color Type</span>
              </button>
              <button
                type="button"
                onClick={handleAddVariant}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold transition-colors shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Variant
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-xl border border-rose-light bg-blush/10 items-center"
              >
                {/* Color */}
                <div className="sm:col-span-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase">
                      Color Swatch
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setTargetVariantIndex(idx);
                        setIsAddColorModalOpen(true);
                      }}
                      className="text-xs text-burgundy hover:underline font-semibold flex items-center gap-0.5"
                      title="Add a new color type manually"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      <span>New Color</span>
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    {v.colorId && colors.find((c) => c.id === v.colorId) && (
                      <span
                        className="absolute left-2.5 w-3 h-3 rounded-full border border-black/20 pointer-events-none z-10"
                        style={{ backgroundColor: colors.find((c) => c.id === v.colorId)?.hex }}
                      />
                    )}
                    <select
                      value={v.colorId}
                      onChange={(e) => {
                        if (e.target.value === '__ADD_NEW__') {
                          setTargetVariantIndex(idx);
                          setIsAddColorModalOpen(true);
                        } else {
                          handleUpdateVariant(idx, 'colorId', e.target.value);
                        }
                      }}
                      className={`w-full py-1.5 text-xs rounded-lg border border-rose-light bg-white focus:outline-none ${
                        v.colorId && colors.find((c) => c.id === v.colorId) ? 'pl-7 pr-2.5' : 'px-2.5'
                      }`}
                    >
                      <option value="">No Color Assigned</option>
                      {colors.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                      <option value="__ADD_NEW__" className="font-bold text-burgundy">
                        + Add Color Type Manually...
                      </option>
                    </select>
                  </div>
                </div>

                {/* Size */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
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
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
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
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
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

      {/* Modal: Add New Color Type Manually */}
      {isAddColorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-rose-light shadow-2xl max-w-md w-full p-6 space-y-5">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-rose-light">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-blush flex items-center justify-center text-burgundy">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-bold text-burgundy">
                    Add Color Type Manually
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Define a custom couture color swatch with hex code and name.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddColorModalOpen(false);
                  setTargetVariantIndex(null);
                }}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-ink hover:bg-rose-light transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Color Name *
                </label>
                <input
                  type="text"
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  placeholder="e.g. Teal Blue, Peach, Rust Orange, Sage Green"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Color Shade (Hex Code) *
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    type="color"
                    value={newColorHex.startsWith('#') && newColorHex.length === 7 ? newColorHex : '#008080'}
                    onChange={(e) => setNewColorHex(e.target.value.toUpperCase())}
                    className="w-10 h-10 rounded-xl cursor-pointer border border-rose-light p-0.5 bg-white shrink-0"
                    title="Choose from color picker"
                  />
                  <input
                    type="text"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value.toUpperCase())}
                    placeholder="#008080"
                    maxLength={7}
                    className="flex-1 px-3.5 py-2 text-xs font-mono uppercase rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                  />
                </div>
              </div>

              {/* Swatch Preview */}
              <div className="p-3 rounded-xl border border-rose-light bg-blush/15 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-7 h-7 rounded-full border border-black/20 shadow-xs shrink-0"
                    style={{ backgroundColor: newColorHex }}
                  />
                  <div>
                    <span className="text-xs font-bold text-burgundy block">
                      {newColorName.trim() || 'Color Preview'}
                    </span>
                    <span className="text-xs font-mono text-[var(--text-muted)]">
                      {newColorHex}
                    </span>
                  </div>
                </div>
                <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white border border-rose-light text-[var(--text-secondary)]">
                  Swatch Preview
                </span>
              </div>

              {/* Quick Luxury Presets */}
              <div>
                <span className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  Or pick a luxury preset shade:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { name: 'Teal Blue', hex: '#008080' },
                    { name: 'Peach', hex: '#FFE5B4' },
                    { name: 'Rust Orange', hex: '#C85A17' },
                    { name: 'Pista Green', hex: '#93C572' },
                    { name: 'Dusty Rose', hex: '#DCAE96' },
                    { name: 'Lavender', hex: '#E6E6FA' },
                    { name: 'Maroon', hex: '#800000' },
                    { name: 'Champagne Gold', hex: '#D4AF37' },
                  ].map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setNewColorName(preset.name);
                        setNewColorHex(preset.hex);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-rose-light bg-white hover:bg-blush/40 text-xs font-medium transition-colors"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-rose-light/70">
              <button
                type="button"
                onClick={() => {
                  setIsAddColorModalOpen(false);
                  setTargetVariantIndex(null);
                }}
                className="px-4 py-2 rounded-xl border border-rose-light hover:bg-blush/30 text-ink text-xs font-semibold transition-colors"
                disabled={isCreatingColor}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateColor}
                disabled={isCreatingColor}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
              >
                {isCreatingColor ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save & Apply Color</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}