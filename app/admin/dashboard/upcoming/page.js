'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  Film,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Upload,
  Play,
  Pause,
  X,
  RefreshCw,
  Sparkles,
  ExternalLink,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getAdminUpcomingVideos,
  createAdminUpcomingVideo,
  updateAdminUpcomingVideo,
  deleteAdminUpcomingVideo,
  uploadToCloudinary,
} from '@/services/admin.service';
import { toast } from 'sonner';

const INITIAL_FORM = {
  title: 'BECOMING',
  subtitle: 'A regal couture preview. Where heritage craftsmanship meets modern bridal silhouettes.',
  badge: 'UPCOMING COLLECTION',
  videoUrl: '',
  thumbnailUrl: '',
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
  const [deleteId, setDeleteId] = useState(null);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const res = await getAdminUpcomingVideos();
      setVideos(res.data || []);
    } catch (err) {
      console.error('Failed to load upcoming videos:', err);
      toast.error('Failed to fetch upcoming videos');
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
    setModalOpen(true);
  };

  const handleOpenEdit = (v) => {
    setEditingVideo(v);
    setFormData({
      title: v.title,
      subtitle: v.subtitle || '',
      badge: v.badge || '',
      videoUrl: v.videoUrl,
      thumbnailUrl: v.thumbnailUrl || '',
      ctaText: v.ctaText || 'VIEW THE COLLECTION',
      ctaUrl: v.ctaUrl || '/collections',
      displayOrder: String(v.displayOrder ?? 0),
      isActive: v.isActive,
    });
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
        videoUrl: res.url,
      }));
      toast.success('Video uploaded successfully!');
    } catch (err) {
      console.error('Video upload failed:', err);
      toast.error('Failed to upload video. You can also paste an MP4 URL directly.');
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
      toast.success('Poster image uploaded successfully!');
    } catch (err) {
      console.error('Poster upload failed:', err);
      toast.error('Failed to upload image. You can also paste a poster URL directly.');
    } finally {
      setUploadingPoster(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Title is required (e.g. BECOMING)');
      return;
    }

    if (!formData.videoUrl.trim()) {
      toast.error('Please upload a video or provide a video URL');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title.trim(),
        subtitle: formData.subtitle.trim() || null,
        badge: formData.badge.trim() || null,
        videoUrl: formData.videoUrl.trim(),
        thumbnailUrl: formData.thumbnailUrl.trim() || null,
        ctaText: formData.ctaText.trim() || 'VIEW THE COLLECTION',
        ctaUrl: formData.ctaUrl.trim() || '/collections',
        displayOrder: parseInt(formData.displayOrder, 10) || 0,
        isActive: Boolean(formData.isActive),
      };

      if (editingVideo) {
        await updateAdminUpcomingVideo(editingVideo.id, payload);
        toast.success(`Updated upcoming video "${payload.title}"`);
      } else {
        await createAdminUpcomingVideo(payload);
        toast.success(`Created upcoming video "${payload.title}"`);
      }

      setModalOpen(false);
      fetchVideos();
    } catch (err) {
      console.error('Failed to save upcoming video:', err);
      toast.error(err.response?.data?.message || 'Failed to save upcoming video');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (v) => {
    try {
      await updateAdminUpcomingVideo(v.id, {
        isActive: !v.isActive,
      });
      toast.success(
        `Video is now ${!v.isActive ? 'Active (Live on Homepage)' : 'Hidden'}`
      );
      setVideos((prev) =>
        prev.map((item) =>
          item.id === v.id ? { ...item, isActive: !item.isActive } : item
        )
      );
    } catch (err) {
      console.error('Failed to toggle status:', err);
      toast.error('Could not update status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminUpcomingVideo(id);
      toast.success('Upcoming video deleted successfully');
      setVideos((prev) => prev.filter((item) => item.id !== id));
      setDeleteId(null);
    } catch (err) {
      console.error('Delete failed:', err);
      toast.error('Failed to delete upcoming video');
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
              Upcoming Collection Video
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-deep-rose/80">
            Manage the cinematic full-width runway video section displayed immediately after <strong>New Arrivals</strong> on the storefront.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchVideos}
            disabled={loading}
            className="p-2.5 rounded-xl border border-rose-light text-deep-rose hover:bg-blush/30 hover:text-burgundy transition-all disabled:opacity-50"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-burgundy hover:bg-burgundy/90 text-white rounded-xl text-sm font-medium transition-all shadow-md hover:shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Add Upcoming Video</span>
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-rose-light flex items-center justify-between">
          <div>
            <p className="text-xs text-charcoal/70 uppercase tracking-wider font-medium">Total Teasers</p>
            <p className="text-2xl font-serif font-bold text-burgundy mt-1">{videos.length}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-blush/40 flex items-center justify-center text-burgundy font-serif font-bold">
            {videos.length}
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
            <p className="text-xs text-charcoal/70 uppercase tracking-wider font-medium">Homepage Placement</p>
            <p className="text-sm font-semibold text-burgundy mt-1">After New Arrivals</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Videos List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-rose-light p-12 text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-burgundy mx-auto mb-3" />
          <p className="text-sm text-charcoal/70 font-medium">Loading upcoming videos...</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-rose-light p-12 text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-blush/40 flex items-center justify-center text-burgundy mx-auto">
            <Film className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-lg font-bold text-burgundy">No Upcoming Videos Configured</h3>
          <p className="text-sm text-charcoal/70 max-w-md mx-auto">
            Add a cinematic runway video teaser like &ldquo;BECOMING&rdquo; to showcase your upcoming bridal and couture collection on the homepage.
          </p>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-burgundy text-white rounded-xl text-sm font-medium shadow-sm hover:bg-burgundy/90"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Video</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {videos.map((v) => (
            <div
              key={v.id}
              className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col group ${
                v.isActive
                  ? 'border-rose-light/80 shadow-sm hover:shadow-md'
                  : 'border-charcoal/10 opacity-75 bg-stone-50/60'
              }`}
            >
              {/* Video Player Box */}
              <div className="relative aspect-[16/9] w-full bg-black overflow-hidden flex items-center justify-center">
                <video
                  src={v.videoUrl}
                  poster={v.thumbnailUrl || undefined}
                  muted
                  loop
                  playsInline
                  controls
                  className="w-full h-full object-cover"
                />

                {/* Status Badges Overlay */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full backdrop-blur-md shadow-sm ${
                      v.isActive
                        ? 'bg-emerald-600/90 text-white'
                        : 'bg-stone-800/80 text-stone-200'
                    }`}
                  >
                    {v.isActive ? (
                      <>
                        <CheckCircle className="w-3 h-3" /> Live on Homepage
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3" /> Hidden
                      </>
                    )}
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/90 text-burgundy backdrop-blur-md shadow-sm">
                    Order: {v.displayOrder}
                  </span>
                </div>

                {v.badge && (
                  <div className="absolute top-3 right-3 z-10 pointer-events-none">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-burgundy/90 text-white backdrop-blur-sm">
                      {v.badge}
                    </span>
                  </div>
                )}
              </div>

              {/* Video Card Details */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif font-bold text-xl text-burgundy tracking-wide">
                      {v.title}
                    </h3>
                  </div>

                  {v.subtitle && (
                    <p className="text-xs text-charcoal/80 mt-1 leading-relaxed line-clamp-2">
                      {v.subtitle}
                    </p>
                  )}

                  {/* CTA Preview */}
                  <div className="mt-3 flex items-center gap-2 text-xs font-medium text-deep-rose">
                    <span className="px-2 py-0.5 rounded bg-rose-50 border border-rose-light text-burgundy font-mono text-[11px]">
                      Button: &ldquo;{v.ctaText || 'VIEW THE COLLECTION'}&rdquo;
                    </span>
                    <span className="text-charcoal/50">→</span>
                    <span className="text-charcoal/70 truncate">{v.ctaUrl || '/collections'}</span>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="pt-4 mt-4 border-t border-rose-light/50 flex items-center justify-between">
                  <button
                    onClick={() => handleToggleActive(v)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                      v.isActive
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {v.isActive ? 'Active' : 'Hidden'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(v)}
                      className="p-2 text-deep-rose hover:text-burgundy hover:bg-blush/40 rounded-lg transition-colors"
                      title="Edit Video"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteId(v.id)}
                      className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Video"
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
                  <Film className="w-5 h-5" />
                </span>
                <h2 className="font-serif text-lg font-bold text-burgundy">
                  {editingVideo ? 'Edit Upcoming Video' : 'Add Upcoming Video'}
                </h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-charcoal/60 hover:text-burgundy hover:bg-blush/40"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Section Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BECOMING"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy font-serif uppercase tracking-wider font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Badge Tag
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. UPCOMING COLLECTION"
                    value={formData.badge}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, badge: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy uppercase"
                  />
                </div>
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                  Subtitle / Teaser Description
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. A regal couture preview. Where heritage craftsmanship meets modern bridal silhouettes."
                  value={formData.subtitle}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy"
                />
              </div>

              {/* Video Upload / URL */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                  Video File / URL <span className="text-rose-500">*</span>
                </label>

                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center mb-2">
                  <label className="flex items-center gap-2 px-4 py-2 bg-blush/40 hover:bg-blush/70 text-burgundy rounded-xl text-xs font-semibold cursor-pointer border border-burgundy/20 transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingVideo ? 'Uploading Video...' : 'Upload Video File'}</span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoUpload}
                      disabled={uploadingVideo}
                      className="hidden"
                    />
                  </label>
                  <span className="text-xs text-charcoal/60">or paste direct video URL (/videos/... or Cloudinary URL)</span>
                </div>

                <input
                  type="text"
                  required
                  placeholder="/videos/upcoming-becoming.mp4 or https://res.cloudinary.com/..."
                  value={formData.videoUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, videoUrl: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-xs focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy font-mono"
                />
              </div>

              {/* Poster Image Upload / URL */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                  Video Poster / Thumbnail (Optional for fast first-frame render)
                </label>

                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center mb-2">
                  <label className="flex items-center gap-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 text-charcoal rounded-xl text-xs font-semibold cursor-pointer border border-stone-300 transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingPoster ? 'Uploading Poster...' : 'Upload Poster Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePosterUpload}
                      disabled={uploadingPoster}
                      className="hidden"
                    />
                  </label>
                  <span className="text-xs text-charcoal/60">or paste direct image URL</span>
                </div>

                <input
                  type="text"
                  placeholder="/videos/upcoming-becoming-poster.jpg or https://..."
                  value={formData.thumbnailUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, thumbnailUrl: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-xs focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy font-mono"
                />
              </div>

              {/* CTA Button Text & Destination URL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    CTA Button Text
                  </label>
                  <input
                    type="text"
                    placeholder="VIEW THE COLLECTION"
                    value={formData.ctaText}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, ctaText: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    CTA Link URL
                  </label>
                  <input
                    type="text"
                    placeholder="/collections or /new-arrivals"
                    value={formData.ctaUrl}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, ctaUrl: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-light/80 text-sm focus:outline-none focus:ring-2 focus:ring-burgundy/30 focus:border-burgundy"
                  />
                </div>
              </div>

              {/* Display Order & Active Visibility */}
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
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Homepage Visibility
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
                      <div className="relative w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-burgundy"></div>
                      <span className="text-xs font-medium text-charcoal">
                        {formData.isActive ? 'Active (Live)' : 'Hidden'}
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
                  className="px-4 py-2.5 rounded-xl border border-rose-light text-charcoal text-sm font-medium hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingVideo || uploadingPoster}
                  className="px-5 py-2.5 bg-burgundy text-white rounded-xl text-sm font-medium hover:bg-burgundy/90 transition-all shadow-md disabled:opacity-50 flex items-center gap-2"
                >
                  {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>{editingVideo ? 'Update Video' : 'Save Video'}</span>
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
              <h3 className="font-serif font-bold text-lg text-burgundy">Delete Upcoming Video?</h3>
              <p className="text-xs text-charcoal/70 mt-1">
                Are you sure you want to remove this video from the upcoming collection section?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-rose-light text-charcoal text-xs font-medium hover:bg-stone-50"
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
