'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Film,
  Image as ImageIcon,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Upload,
  X,
  RefreshCw,
  Sparkles,
  LayoutTemplate,
  Video,
} from 'lucide-react';
import {
  getAdminUpcomingVideos,
  createAdminUpcomingVideo,
  updateAdminUpcomingVideo,
  deleteAdminUpcomingVideo,
  uploadToCloudinary,
} from '@/services/admin.service';
import { toast } from 'sonner';

const TEMPLATE_PRESETS = [
  {
    id: 'CINEMATIC_CENTER',
    name: 'Editorial Center',
    desc: 'Full-width film/photo with centered title, Play icon & button',
  },
  {
    id: 'SPLIT_SHOWCASE',
    name: 'Split Atelier',
    desc: '50/50 side-by-side visual stage + luxury campaign story card',
  },
  {
    id: 'LOOKBOOK_GALLERY',
    name: 'Lookbook Reel',
    desc: 'Main stage + clickable strip for multiple photos & videos',
  },
  {
    id: 'MINIMAL_POSTER',
    name: 'Minimal Billboard',
    desc: 'Clean full-bleed campaign frame with bottom-left copy',
  },
];

const INITIAL_FORM = {
  title: 'BECOMING',
  subtitle: 'A regal couture preview. Where heritage craftsmanship meets modern bridal silhouettes.',
  badge: 'UPCOMING COLLECTION',
  mediaType: 'VIDEO',
  template: 'CINEMATIC_CENTER',
  videoUrl: '',
  thumbnailUrl: '',
  galleryUrls: [],
  ctaText: 'VIEW THE COLLECTION',
  ctaUrl: '/collections',
  displayOrder: '0',
  isActive: true,
};

export default function AdminUpcomingVideosPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newGalleryType, setNewGalleryType] = useState('PHOTO');
  const [newGalleryCaption, setNewGalleryCaption] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const res = await getAdminUpcomingVideos();
      setVideos(res.data || []);
    } catch (err) {
      console.error('Failed to load Becoming Films:', err);
      toast.error('Failed to fetch Becoming Films campaigns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handleOpenCreate = () => {
    setEditingVideo(null);
    setFormData(INITIAL_FORM);
    setNewGalleryUrl('');
    setNewGalleryCaption('');
    setModalOpen(true);
  };

  const handleOpenEdit = (v) => {
    setEditingVideo(v);
    setFormData({
      title: v.title,
      subtitle: v.subtitle || '',
      badge: v.badge || '',
      mediaType: v.mediaType === 'PHOTO' ? 'PHOTO' : 'VIDEO',
      template: v.template || 'CINEMATIC_CENTER',
      videoUrl: v.videoUrl || '',
      thumbnailUrl: v.thumbnailUrl || '',
      galleryUrls: Array.isArray(v.galleryUrls) ? v.galleryUrls : [],
      ctaText: v.ctaText || 'VIEW THE COLLECTION',
      ctaUrl: v.ctaUrl || '/collections',
      displayOrder: String(v.displayOrder ?? 0),
      isActive: v.isActive,
    });
    setNewGalleryUrl('');
    setNewGalleryCaption('');
    setModalOpen(true);
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      toast.error('Please upload a valid video file (MP4, WebM, MOV)');
      return;
    }

    setUploadingVideo(true);
    try {
      const res = await uploadToCloudinary(file);
      setFormData((prev) => ({
        ...prev,
        mediaType: 'VIDEO',
        videoUrl: res.url,
      }));
      toast.success('Video uploaded successfully!');
    } catch (err) {
      console.error('Video upload failed:', err);
      toast.error('Failed to upload video.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handlePosterUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (JPEG, PNG, WebP)');
      return;
    }

    setUploadingPoster(true);
    try {
      const res = await uploadToCloudinary(file);
      setFormData((prev) => ({
        ...prev,
        thumbnailUrl: res.url,
      }));
      toast.success('Photo uploaded successfully!');
    } catch (err) {
      console.error('Photo upload failed:', err);
      toast.error('Failed to upload image.');
    } finally {
      setUploadingPoster(false);
    }
  };

  const handleGalleryBatchUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingGallery(true);
    try {
      const uploadedItems = [];
      for (const file of files) {
        const isVid = file.type.startsWith('video/');
        const res = await uploadToCloudinary(file);
        uploadedItems.push({
          type: isVid ? 'VIDEO' : 'PHOTO',
          url: res.url,
          thumbnailUrl: isVid ? null : res.url,
          caption: file.name.replace(/\.[^/.]+$/, ''),
        });
      }

      setFormData((prev) => ({
        ...prev,
        galleryUrls: [...(prev.galleryUrls || []), ...uploadedItems],
      }));
      toast.success(`Added ${uploadedItems.length} media item(s) to showcase gallery`);
    } catch (err) {
      console.error('Multi-media upload failed:', err);
      toast.error('Some media files failed to upload.');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleAddGalleryUrlItem = () => {
    if (!newGalleryUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      galleryUrls: [
        ...(prev.galleryUrls || []),
        {
          type: newGalleryType,
          url: newGalleryUrl.trim(),
          thumbnailUrl: newGalleryType === 'PHOTO' ? newGalleryUrl.trim() : null,
          caption: newGalleryCaption.trim() || null,
        },
      ],
    }));
    setNewGalleryUrl('');
    setNewGalleryCaption('');
  };

  const handleRemoveGalleryItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      galleryUrls: (prev.galleryUrls || []).filter((_, i) => i !== index),
    }));
  };

  const handleQuickTemplateSwitch = async (item, templateId) => {
    try {
      await updateAdminUpcomingVideo(item.id, { template: templateId });
      setVideos((prev) =>
        prev.map((v) => (v.id === item.id ? { ...v, template: templateId } : v))
      );
      toast.success(`Template switched to ${TEMPLATE_PRESETS.find((t) => t.id === templateId)?.name}`);
    } catch {
      toast.error('Failed to switch template');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Title is required (e.g. BECOMING)');
      return;
    }

    const hasMedia =
      formData.mediaType === 'VIDEO'
        ? Boolean(formData.videoUrl.trim() || formData.galleryUrls?.some((g) => g.type === 'VIDEO'))
        : Boolean(formData.thumbnailUrl.trim() || formData.galleryUrls?.length);

    if (!hasMedia) {
      toast.error(
        formData.mediaType === 'VIDEO'
          ? 'Please upload a video or provide a video URL'
          : 'Please upload a photo or add media to gallery'
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title.trim(),
        subtitle: formData.subtitle.trim() || null,
        badge: formData.badge.trim() || null,
        mediaType: formData.mediaType,
        template: formData.template,
        videoUrl: formData.videoUrl.trim() || null,
        thumbnailUrl: formData.thumbnailUrl.trim() || null,
        galleryUrls: formData.galleryUrls || [],
        ctaText: formData.ctaText.trim() || 'VIEW THE COLLECTION',
        ctaUrl: formData.ctaUrl.trim() || '/collections',
        displayOrder: parseInt(formData.displayOrder, 10) || 0,
        isActive: Boolean(formData.isActive),
      };

      if (editingVideo) {
        await updateAdminUpcomingVideo(editingVideo.id, payload);
        toast.success(`Updated "${payload.title}"`);
      } else {
        await createAdminUpcomingVideo(payload);
        toast.success(`Created "${payload.title}"`);
      }

      setModalOpen(false);
      fetchVideos();
    } catch (err) {
      console.error('Failed to save Becoming campaign:', err);
      toast.error(err.response?.data?.message || 'Failed to save campaign');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (v) => {
    try {
      await updateAdminUpcomingVideo(v.id, { isActive: !v.isActive });
      toast.success(`Item is now ${!v.isActive ? 'Live on Homepage' : 'Hidden'}`);
      setVideos((prev) =>
        prev.map((item) => (item.id === v.id ? { ...item, isActive: !item.isActive } : item))
      );
    } catch {
      toast.error('Could not update status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminUpcomingVideo(id);
      toast.success('Deleted successfully');
      setVideos((prev) => prev.filter((item) => item.id !== id));
      setDeleteId(null);
    } catch {
      toast.error('Failed to delete');
    }
  };

  const activeCount = videos.filter((v) => v.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-rose-light shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-burgundy/10 text-burgundy">
              <Film className="w-5 h-5" />
            </span>
            <h1 className="font-serif text-2xl font-bold text-burgundy">
              Becoming Films Studio
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Manage multiple videos, high-res photos, and visual display templates for the <strong>BECOMING</strong> homepage showcase.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchVideos}
            disabled={loading}
            className="p-2.5 rounded-xl border border-rose-light text-[var(--text-secondary)] hover:bg-blush/30 hover:text-[var(--text-primary)] transition-all disabled:opacity-50"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-burgundy hover:bg-burgundy/90 text-white rounded-xl text-sm font-medium transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add Film / Photo Slide</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-rose-light flex items-center justify-between">
          <div>
            <p className="text-xs text-charcoal/70 uppercase tracking-wider font-medium">Total Campaigns</p>
            <p className="text-2xl font-serif font-bold text-burgundy mt-1">{videos.length}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-blush/40 flex items-center justify-center text-burgundy font-serif font-bold">
            {videos.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-rose-light flex items-center justify-between">
          <div>
            <p className="text-xs text-charcoal/70 uppercase tracking-wider font-medium">Live On Storefront</p>
            <p className="text-2xl font-serif font-bold text-emerald-700 mt-1">{activeCount}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-rose-light flex items-center justify-between">
          <div>
            <p className="text-xs text-charcoal/70 uppercase tracking-wider font-medium">Supported Media</p>
            <p className="text-sm font-semibold text-burgundy mt-1">Videos · Photos · Templates</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-rose-light p-12 text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-burgundy mx-auto mb-3" />
          <p className="text-sm text-charcoal/70 font-medium">Loading Becoming Films...</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-rose-light p-12 text-center space-y-3">
          <Film className="w-10 h-10 text-burgundy mx-auto" />
          <h3 className="font-serif text-lg font-bold text-burgundy">No Becoming Films Configured</h3>
          <p className="text-sm text-charcoal/70 max-w-md mx-auto">
            Add videos, editorial campaign photos, and select a showcase template for the homepage.
          </p>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-burgundy text-white rounded-xl text-sm font-medium shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Slide</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {videos.map((v) => {
            const extraCount = Array.isArray(v.galleryUrls) ? v.galleryUrls.length : 0;
            const currentTemplate = v.template || 'CINEMATIC_CENTER';

            return (
              <div
                key={v.id}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col ${
                  v.isActive ? 'border-rose-light/80 shadow-sm' : 'border-charcoal/10 opacity-75'
                }`}
              >
                <div className="relative aspect-[16/9] w-full bg-black overflow-hidden flex items-center justify-center">
                  {v.mediaType === 'PHOTO' && !v.videoUrl ? (
                    v.thumbnailUrl ? (
                      <Image
                        src={v.thumbnailUrl}
                        alt={v.title}
                        fill
                        unoptimized={v.thumbnailUrl.startsWith('/uploads')}
                        className="object-cover"
                      />
                    ) : null
                  ) : (
                    <video
                      src={v.videoUrl}
                      poster={v.thumbnailUrl || undefined}
                      muted
                      loop
                      playsInline
                      controls
                      className="w-full h-full object-cover"
                    />
                  )}

                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full backdrop-blur-md ${
                        v.isActive ? 'bg-emerald-600/90 text-white' : 'bg-stone-800/80 text-[#D6CFC4]'
                      }`}
                    >
                      {v.isActive ? (
                        <>
                          <CheckCircle className="w-3 h-3" /> Live
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3" /> Hidden
                        </>
                      )}
                    </span>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-white/90 text-burgundy">
                      {v.mediaType === 'PHOTO' ? 'Photo Mode' : 'Video Mode'}
                    </span>
                    {extraCount > 0 && (
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-black/75 text-white">
                        +{extraCount} gallery items
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif font-bold text-xl text-burgundy tracking-wide">
                        {v.title}
                      </h3>
                      <span className="text-xs text-[var(--text-muted)] font-mono">Order: {v.displayOrder}</span>
                    </div>
                    {v.subtitle && (
                      <p className="text-xs text-charcoal/80 mt-1 line-clamp-2">{v.subtitle}</p>
                    )}

                    {/* Quick Template Switcher */}
                    <div className="mt-3 pt-3 border-t border-[var(--line)]">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5 mb-1.5">
                        <LayoutTemplate className="w-3.5 h-3.5 text-burgundy" />
                        Active Homepage Template
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {TEMPLATE_PRESETS.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => handleQuickTemplateSwitch(v, tpl.id)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${
                              currentTemplate === tpl.id
                                ? 'bg-burgundy text-white border-burgundy'
                                : 'bg-[var(--bg2)] text-[var(--text-secondary)] border-[var(--line)] hover:border-burgundy'
                            }`}
                          >
                            {tpl.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-rose-light/50 flex items-center justify-between">
                    <button
                      onClick={() => handleToggleActive(v)}
                      className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        v.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-[var(--bg2)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {v.isActive ? 'Active' : 'Hidden'}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEdit(v)}
                        className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-blush/40 rounded-lg transition-colors"
                        title="Edit Campaign"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteId(v.id)}
                        className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl border border-rose-light max-w-2xl w-full p-6 shadow-2xl relative my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-rose-light mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-burgundy/10 text-burgundy">
                  <Film className="w-5 h-5" />
                </span>
                <h2 className="font-serif text-lg font-bold text-burgundy">
                  {editingVideo ? 'Edit Becoming Campaign' : 'Add Becoming Film / Photo Slide'}
                </h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-charcoal/60 hover:text-[var(--text-primary)] hover:bg-blush/40"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Template Preset Selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-2">
                  Layout Template Preset
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TEMPLATE_PRESETS.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, template: tpl.id }))}
                      className={`text-left p-3 rounded-xl border transition ${
                        formData.template === tpl.id
                          ? 'border-burgundy bg-blush/40 ring-1 ring-burgundy/30'
                          : 'border-[var(--line)] hover:border-burgundy/50'
                      }`}
                    >
                      <p className="text-xs font-semibold text-burgundy">{tpl.name}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{tpl.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Media Type */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-2">
                  Primary Slide Media Type
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, mediaType: 'VIDEO' }))}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      formData.mediaType === 'VIDEO'
                        ? 'bg-burgundy text-white border-burgundy'
                        : 'bg-[var(--bg2)] text-[var(--text-secondary)] border-[var(--line)]'
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    <span>Video Showcase</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, mediaType: 'PHOTO' }))}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      formData.mediaType === 'PHOTO'
                        ? 'bg-burgundy text-white border-burgundy'
                        : 'bg-[var(--bg2)] text-[var(--text-secondary)] border-[var(--line)]'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Photo Editorial</span>
                  </button>
                </div>
              </div>

              {/* Title & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Heading Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm font-serif uppercase tracking-wider font-bold focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Eyebrow Badge
                  </label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData((p) => ({ ...p, badge: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm uppercase focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                  Campaign Subtitle / Quote
                </label>
                <textarea
                  rows={2}
                  value={formData.subtitle}
                  onChange={(e) => setFormData((p) => ({ ...p, subtitle: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:border-burgundy"
                />
              </div>

              {/* Video Upload / URL (shown when VIDEO, optional for PHOTO) */}
              {formData.mediaType === 'VIDEO' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Primary Video File / URL *
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center mb-2">
                    <label className="flex items-center gap-2 px-4 py-2 bg-blush/40 hover:bg-blush/70 text-burgundy rounded-xl text-xs font-semibold cursor-pointer border border-burgundy/20">
                      <Upload className="w-4 h-4" />
                      <span>{uploadingVideo ? 'Uploading Video...' : 'Upload Video'}</span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoUpload}
                        disabled={uploadingVideo}
                        className="hidden"
                      />
                    </label>
                    <span className="text-xs text-charcoal/60">or paste video URL (/videos/... or MP4 URL)</span>
                  </div>
                  <input
                    type="text"
                    placeholder="/videos/upcoming-becoming.mp4"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData((p) => ({ ...p, videoUrl: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-xs font-mono focus:outline-none focus:border-burgundy"
                  />
                </div>
              )}

              {/* Primary Photo / Video Poster */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                  {formData.mediaType === 'PHOTO' ? 'Primary Editorial Photo *' : 'Poster / Cover Photo (Optional)'}
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center mb-2">
                  <label className="flex items-center gap-2 px-4 py-2 bg-[var(--bg2)] hover:bg-[var(--surface-hover)] text-charcoal rounded-xl text-xs font-semibold cursor-pointer border border-[var(--line)]">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingPoster ? 'Uploading Photo...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePosterUpload}
                      disabled={uploadingPoster}
                      className="hidden"
                    />
                  </label>
                  <span className="text-xs text-charcoal/60">or paste image URL</span>
                </div>
                <input
                  type="text"
                  placeholder="/videos/upcoming-becoming-poster.jpg or https://..."
                  value={formData.thumbnailUrl}
                  onChange={(e) => setFormData((p) => ({ ...p, thumbnailUrl: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-xs font-mono focus:outline-none focus:border-burgundy"
                />
              </div>

              {/* Multi-Video & Multi-Photo Campaign Gallery */}
              <div className="p-4 rounded-xl border border-[var(--line)] bg-[var(--bg2)]/70 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-burgundy">
                      Additional Campaign Photos &amp; Videos ({formData.galleryUrls?.length || 0})
                    </h4>
                    <p className="text-xs text-[var(--text-muted)]">
                      Attach multiple lookbook photos &amp; videos to cycle inside this showcase.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-burgundy text-white text-xs font-semibold cursor-pointer hover:bg-deep-rose transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingGallery ? 'Uploading...' : 'Multi-Upload Media'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleGalleryBatchUpload}
                      disabled={uploadingGallery}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Manual URL Quick Add */}
                <div className="grid grid-cols-1 sm:grid-cols-[100px_1fr_1fr_auto] gap-2">
                  <select
                    value={newGalleryType}
                    onChange={(e) => setNewGalleryType(e.target.value)}
                    className="px-2.5 py-2 text-xs border border-[var(--line)] rounded-lg bg-white"
                  >
                    <option value="PHOTO">Photo</option>
                    <option value="VIDEO">Video</option>
                  </select>
                  <input
                    type="text"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="Paste photo or video URL..."
                    className="px-3 py-2 text-xs border border-[var(--line)] rounded-lg bg-white font-mono"
                  />
                  <input
                    type="text"
                    value={newGalleryCaption}
                    onChange={(e) => setNewGalleryCaption(e.target.value)}
                    placeholder="Optional caption"
                    className="px-3 py-2 text-xs border border-[var(--line)] rounded-lg bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrlItem}
                    className="px-3 py-2 bg-stone-800 text-white text-xs font-semibold rounded-lg hover:bg-black"
                  >
                    + Add
                  </button>
                </div>

                {/* Attached Media Chips */}
                {(formData.galleryUrls || []).length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pt-1">
                    {formData.galleryUrls.map((g, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-[var(--line)]"
                      >
                        <div className="relative w-10 h-10 rounded bg-stone-900 overflow-hidden shrink-0 flex items-center justify-center text-white">
                          {g.type === 'PHOTO' ? (
                            <Image
                              src={g.url}
                              alt={g.caption || 'Photo'}
                              fill
                              unoptimized={g.url.startsWith('/uploads')}
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : (
                            <Video className="w-4 h-4 text-amber-300" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-bold uppercase text-burgundy block">
                            {g.type}
                          </span>
                          <p className="text-xs text-[var(--text-secondary)] truncate">
                            {g.caption || g.url}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryItem(idx)}
                          className="p-1 text-[var(--text-muted)] hover:text-red-600"
                          title="Remove media"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CTA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={formData.ctaText}
                    onChange={(e) => setFormData((p) => ({ ...p, ctaText: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm uppercase focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    CTA Destination URL
                  </label>
                  <input
                    type="text"
                    value={formData.ctaUrl}
                    onChange={(e) => setFormData((p) => ({ ...p, ctaUrl: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              {/* Order & Visibility */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData((p) => ({ ...p, displayOrder: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center cursor-pointer gap-2.5">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.isActive)}
                      onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                      className="w-4 h-4 accent-burgundy"
                    />
                    <span className="text-xs font-medium text-charcoal">
                      Live on Storefront Homepage
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-rose-light">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-rose-light text-charcoal text-sm font-medium hover:bg-[var(--surface-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingVideo || uploadingPoster || uploadingGallery}
                  className="px-5 py-2.5 bg-burgundy text-white rounded-xl text-sm font-medium hover:bg-burgundy/90 disabled:opacity-50 flex items-center gap-2"
                >
                  {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>{editingVideo ? 'Update Campaign' : 'Save Campaign'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-rose-light max-w-sm w-full p-6 shadow-2xl text-center space-y-4">
            <Trash2 className="w-8 h-8 text-rose-600 mx-auto" />
            <div>
              <h3 className="font-serif font-bold text-lg text-burgundy">Delete Campaign Slide?</h3>
              <p className="text-xs text-charcoal/70 mt-1">
                This removes this slide from the Becoming Films section.
              </p>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-rose-light text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-medium hover:bg-rose-700"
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
