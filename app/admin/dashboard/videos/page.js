'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Video as VideoIcon,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Upload,
  Play,
  X,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import {
  getAdminVideos,
  createAdminVideo,
  updateAdminVideo,
  deleteAdminVideo,
  uploadToCloudinary,
  getAdminProducts,
} from '@/services/admin.service';
import { toast } from 'sonner';

const INITIAL_FORM = {
  title: '',
  description: '',
  videoUrl: '',
  thumbnailUrl: '',
  displayOrder: '0',
  linkedProductId: '',
  isActive: true,
};

export default function AdminVideosPage() {
  const [videos, setVideos] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(null);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const res = await getAdminVideos();
      setVideos(res.data?.videos || res.videos || []);
    } catch (err) {
      console.error('Failed to load videos:', err);
      toast.error('Failed to fetch videos');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductsList = async () => {
    try {
      const res = await getAdminProducts({ limit: 100 });
      setProducts(res.data?.products || res.products || []);
    } catch (err) {
      console.error('Failed to fetch products for video linking:', err);
    }
  };

  useEffect(() => {
    fetchVideos();
    fetchProductsList();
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
      description: v.description || '',
      videoUrl: v.videoUrl,
      thumbnailUrl: v.thumbnailUrl || '',
      displayOrder: (v.displayOrder || 0).toString(),
      linkedProductId: v.linkedProductId || '',
      isActive: v.isActive,
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const res = await uploadToCloudinary(file);
      setFormData((prev) => ({ ...prev, [field]: res.url }));
      toast.success(`${field === 'videoUrl' ? 'Video' : 'Thumbnail'} uploaded successfully`);
    } catch (err) {
      console.error(err);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleToggleActive = async (v) => {
    try {
      await updateAdminVideo(v.id, { isActive: !v.isActive });
      toast.success(`Video ${!v.isActive ? 'activated' : 'deactivated'}`);
      fetchVideos();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update video status');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this showcase video?')) return;
    try {
      await deleteAdminVideo(id);
      toast.success('Video deleted');
      fetchVideos();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete video');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.videoUrl) {
      toast.error('Title and Video URL are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description || null,
        videoUrl: formData.videoUrl,
        thumbnailUrl: formData.thumbnailUrl || null,
        displayOrder: parseInt(formData.displayOrder, 10) || 0,
        linkedProductId: formData.linkedProductId || null,
        isActive: formData.isActive,
      };

      if (editingVideo) {
        await updateAdminVideo(editingVideo.id, payload);
        toast.success('Video updated');
      } else {
        await createAdminVideo(payload);
        toast.success('Video added to showcase');
      }
      setModalOpen(false);
      fetchVideos();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save video');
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
            Video Showcase & Reels
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Curate boutique couture reels, bridal fashion walk videos, and &quot;Shop This Look&quot; showcases.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchVideos}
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
            Add Video
          </button>
        </div>
      </div>

      {/* Videos Grid */}
      {loading ? (
        <div className="bg-white rounded-xl border border-rose-light p-12 text-center text-sm text-[var(--text-muted)]">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-burgundy" />
          Loading showcase videos...
        </div>
      ) : videos.length === 0 ? (
        <div className="bg-white rounded-xl border border-rose-light p-12 text-center">
          <VideoIcon className="w-10 h-10 mx-auto text-[var(--text-muted)] mb-3" />
          <h3 className="text-base font-semibold text-ink">No showcase videos yet</h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Add boutique video clips and reels to display on the homepage Video Showcase.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((v) => (
            <div
              key={v.id}
              className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden flex flex-col group hover:shadow-md transition"
            >
              {/* Video or Thumbnail Preview */}
              <div className="relative aspect-[9/14] w-full bg-stone-900 overflow-hidden flex items-center justify-center">
                {v.thumbnailUrl ? (
                  <Image
                    src={v.thumbnailUrl}
                    alt={v.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="text-center p-4">
                    <VideoIcon className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-2" />
                    <span className="text-xs text-[var(--text-muted)]">Showcase Reel</span>
                  </div>
                )}

                {/* Play Button Overlay */}
                <button
                  onClick={() => setPlayingVideo(v)}
                  className="absolute inset-0 m-auto w-12 h-12 bg-burgundy/80 hover:bg-burgundy text-white rounded-full flex items-center justify-center shadow-lg transition transform hover:scale-110"
                >
                  <Play className="w-5 h-5 ml-0.5 fill-white" />
                </button>

                {/* Status Badges */}
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <span className="px-2 py-0.5 bg-ink/75 backdrop-blur-xs text-white text-xs font-semibold rounded">
                    Order: {v.displayOrder}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      v.isActive ? 'bg-emerald-600 text-white' : 'bg-stone-700 text-[#D6CFC4]'
                    }`}
                  >
                    {v.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              {/* Video Info */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-base font-bold text-burgundy line-clamp-1">
                    {v.title}
                  </h3>
                  {v.description && (
                    <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">{v.description}</p>
                  )}
                  {v.product && (
                    <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] bg-rose-light/40 px-2 py-0.5 rounded">
                      <ShoppingBag className="w-3 h-3" />
                      <span className="truncate max-w-[160px]">Shop: {v.product.name}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-rose-light flex items-center justify-between">
                  <button
                    onClick={() => handleToggleActive(v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition ${
                      v.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-[var(--bg2)] text-[var(--text-secondary)] border-[var(--line)]'
                    }`}
                  >
                    {v.isActive ? (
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
                      onClick={() => handleOpenEdit(v)}
                      className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(v.id)}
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

      {/* Video Player Modal */}
      {playingVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-ink/75 backdrop-blur-sm"
            onClick={() => setPlayingVideo(null)}
          />
          <div className="relative bg-black rounded-2xl overflow-hidden max-w-sm w-full shadow-2xl">
            <button
              onClick={() => setPlayingVideo(null)}
              className="absolute top-3 right-3 z-10 p-1.5 bg-black/60 rounded-full text-white hover:bg-black"
            >
              <X className="w-5 h-5" />
            </button>
            <video
              src={playingVideo.videoUrl}
              controls
              autoPlay
              className="w-full aspect-[9/16] object-cover"
            />
            <div className="p-4 bg-stone-900 text-white">
              <h4 className="font-serif text-base font-bold text-champagne">{playingVideo.title}</h4>
              {playingVideo.description && (
                <p className="text-xs text-[var(--text-muted)] mt-1">{playingVideo.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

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
                {editingVideo ? 'Edit Showcase Video' : 'Add New Showcase Video'}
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
                  Video Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Velvet Lehenga Runway Walk"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Handcrafted zardozi detailing in motion"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                />
              </div>

              {/* Video URL / Upload */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Video URL (.mp4 / Cloudinary) *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="https://... or /uploads/... video file"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    className="flex-1 text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 bg-blush/60 hover:bg-blush border border-rose-light rounded-lg text-xs font-semibold text-burgundy transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'videoUrl')}
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>

              {/* Thumbnail URL / Upload */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Thumbnail Image (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://... or /uploads/... poster image"
                    value={formData.thumbnailUrl}
                    onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                    className="flex-1 text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 bg-blush/60 hover:bg-blush border border-rose-light rounded-lg text-xs font-semibold text-burgundy transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'thumbnailUrl')}
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>

              {/* Linked Product ("Shop This Look") */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Linked Product (&quot;Shop This Look&quot;)
                </label>
                <select
                  value={formData.linkedProductId}
                  onChange={(e) => setFormData({ ...formData, linkedProductId: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                >
                  <option value="">No product linked</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (₹{Number(p.price).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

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

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="videoIsActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 text-burgundy accent-burgundy rounded"
                />
                <label htmlFor="videoIsActive" className="text-xs text-[var(--text-secondary)] font-medium">
                  Video is active and visible in Video Showcase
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
                  {saving ? 'Saving...' : editingVideo ? 'Update Video' : 'Add Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
