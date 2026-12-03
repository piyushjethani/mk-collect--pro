'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  Upload,
  Trash2,
  Copy,
  Check,
  Image as ImageIcon,
  Video as VideoIcon,
  Loader2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { getMediaList, uploadToCloudinary, deleteMediaRecord } from '@/services/admin.service';
import { toast } from 'sonner';

export default function AdminMediaPage() {
  const [mediaItems, setMediaItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 24, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState(null);

  const loadMedia = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getMediaList({
        page,
        limit: 24,
        type: filterType || undefined,
      });
      setMediaItems(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 24, totalPages: 1 });
    } catch (err) {
      console.error('Failed to load media:', err);
      toast.error('Failed to load media assets');
    } finally {
      setLoading(false);
    }
  }, [page, filterType]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadPromises = files.map((file) => uploadToCloudinary(file));
      const results = await Promise.all(uploadPromises);
      const hasLocal = results.some((r) => r.provider === 'local');
      if (hasLocal) {
        toast.info(
          `Uploaded ${files.length} asset(s) to local storage. (Check Cloudinary Cloud Name in .env to upload to your cloud)`,
          { duration: 6000 }
        );
      } else {
        toast.success(`Successfully uploaded ${files.length} asset(s) to Cloudinary!`);
      }
      loadMedia();
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Upload failed. Please check Cloudinary credentials.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleCopyUrl = (url, id) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success('Asset URL copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this media asset?')) return;

    try {
      await deleteMediaRecord(id);
      toast.success('Media asset deleted');
      loadMedia();
    } catch (err) {
      toast.error(err.message || 'Failed to delete media asset');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
            Media Library ({meta.total})
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Cloudinary cloud assets (signed direct upload) for products, banners, and reels.
          </p>
        </div>

        {/* Upload Trigger Button */}
        <div>
          <input
            type="file"
            id="media-upload-direct"
            multiple
            accept="image/*,video/*"
            onChange={handleUpload}
            className="hidden"
            disabled={isUploading}
          />
          <label
            htmlFor="media-upload-direct"
            className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs sm:text-sm font-semibold shadow-md transition-colors"
          >
            {isUploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>{isUploading ? 'Uploading to Cloudinary...' : 'Upload Media'}</span>
          </label>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-rose-light shadow-sm">
        <div className="flex items-center gap-2">
          {[
            { label: 'All Assets', value: '' },
            { label: 'Images', value: 'IMAGE' },
            { label: 'Videos', value: 'VIDEO' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setFilterType(tab.value);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                filterType === tab.value
                  ? 'bg-burgundy text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:bg-blush/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-[var(--text-muted)] pr-2">
          Storage: <strong>Cloudinary (muskancollection)</strong>
        </span>
      </div>

      {/* Media Grid */}
      <div className="bg-white p-6 rounded-2xl border border-rose-light shadow-sm">
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 text-burgundy animate-spin mx-auto mb-3" />
            <p className="text-xs text-[var(--text-secondary)] font-medium">Fetching media assets...</p>
          </div>
        ) : mediaItems.length === 0 ? (
          <div className="py-16 text-center">
            <ImageIcon className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
            <h3 className="font-serif text-base font-bold text-burgundy mb-1">No media assets found</h3>
            <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto mb-4">
              Upload your high-resolution product photography and video reels.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {mediaItems.map((item) => {
              const isVideo = item.type === 'VIDEO';

              return (
                <div
                  key={item.id}
                  className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-blush/20 border border-rose-light shadow-xs hover:shadow-md transition-all flex flex-col justify-end"
                >
                  {isVideo ? (
                    <div className="w-full h-full flex items-center justify-center bg-ink/10 text-burgundy">
                      <VideoIcon className="w-8 h-8" />
                    </div>
                  ) : (
                    <Image
                      src={item.url}
                      alt={item.publicId}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}

                  {/* Format Badge */}
                  <span className="absolute top-2 left-2 bg-ink/70 text-white text-xs font-mono px-1.5 py-0.5 rounded uppercase">
                    {item.format || (isVideo ? 'mp4' : 'jpg')}
                  </span>

                  {/* Hover Overlay Actions */}
                  <div className="absolute inset-0 bg-ink/65 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                    <button
                      onClick={() => handleCopyUrl(item.url, item.id)}
                      className="p-2 rounded-full bg-white text-burgundy hover:bg-champagne hover:text-ink transition-colors shadow-sm"
                      title="Copy URL"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-white text-burgundy hover:bg-blush transition-colors shadow-sm"
                      title="Open full image"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-full bg-white text-red-600 hover:bg-red-600 hover:text-white transition-colors shadow-sm"
                      title="Delete asset"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between pt-6 mt-6 border-t border-rose-light/50 text-xs">
            <span className="text-[var(--text-secondary)]">
              Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> ({meta.total} assets)
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-rose-light bg-white disabled:opacity-40 text-[var(--text-secondary)] hover:bg-rose-light"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage(Math.min(meta.totalPages, page + 1))}
                disabled={page === meta.totalPages}
                className="p-1.5 rounded-lg border border-rose-light bg-white disabled:opacity-40 text-[var(--text-secondary)] hover:bg-rose-light"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}