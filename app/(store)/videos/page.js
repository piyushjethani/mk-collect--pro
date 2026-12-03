'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Play,
  X,
  ShoppingBag,
  ExternalLink,
  Sparkles,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';

export default function VideoShowcasePage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        const res = await fetch(`${apiUrl}/videos`);
        const data = await res.json();
        setVideos(data.data || []);
      } catch (err) {
        console.error('Failed to load videos:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

  return (
    <div className="bg-offwhite min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="text-xs text-[var(--text-muted)] mb-6 flex items-center gap-1.5 font-medium">
          <Link href="/" className="hover:text-[var(--text-primary)] transition">Home</Link>
          <span>/</span>
          <span className="text-burgundy font-semibold">Video Showcase</span>
        </nav>

        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-px w-8 sm:w-12 bg-champagne" />
            <span className="text-xs font-semibold tracking-widest uppercase text-champagne">
              Couture In Motion
            </span>
            <span className="h-px w-8 sm:w-12 bg-champagne" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-burgundy">
            Video Showcase & Reels
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mt-3 leading-relaxed">
            Experience the exquisite hand-embroidery, silk drape, and regal grace of our boutique collections captured in motion. Click any reel to &quot;Shop This Look&quot;.
          </p>
        </div>

        {/* Videos Grid */}
        {loading ? (
          <div className="py-20 text-center text-sm text-[var(--text-muted)]">
            Loading boutique couture reels...
          </div>
        ) : videos.length === 0 ? (
          <div className="py-20 text-center text-sm text-[var(--text-muted)]">
            No videos available at the moment. Please check back shortly.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((vid) => (
              <div
                key={vid.id}
                onClick={() => setActiveVideo(vid)}
                className="group relative bg-stone-900 rounded-2xl overflow-hidden shadow-md cursor-pointer aspect-[9/16] hover:shadow-2xl transition-all duration-300"
              >
                {/* Poster / Thumbnail or Video Loop Preview */}
                {vid.thumbnailUrl ? (
                  <Image
                    src={vid.thumbnailUrl}
                    alt={vid.title}
                    fill
                    unoptimized={vid.thumbnailUrl.startsWith('/uploads')}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <video
                    src={vid.videoUrl}
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                )}

                {/* Dark Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 group-hover:via-black/10 transition" />

                {/* Central Play Button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-burgundy/85 text-white flex items-center justify-center shadow-xl backdrop-blur-xs group-hover:scale-110 group-hover:bg-burgundy transition-all duration-300">
                    <Play className="w-6 h-6 ml-1 fill-white" />
                  </div>
                </div>

                {/* Bottom Content Bar */}
                <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                  <h3 className="font-serif text-lg font-bold text-white group-hover:text-champagne transition-colors line-clamp-1">
                    {vid.title}
                  </h3>
                  {vid.description && (
                    <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2 leading-relaxed">
                      {vid.description}
                    </p>
                  )}

                  {vid.product && (
                    <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-champagne border border-white/20">
                      <ShoppingBag className="w-3 h-3 text-champagne" />
                      <span>Shop This Look</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* "Shop This Look" Video Lightbox Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <div
            className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity"
            onClick={() => setActiveVideo(null)}
          />

          <div className="relative bg-stone-950 rounded-2xl overflow-hidden max-w-4xl w-full shadow-2xl flex flex-col md:flex-row border border-stone-800 max-h-[92vh]">
            {/* Close Button */}
            <button
              onClick={() => setActiveVideo(null)}
              className="absolute top-3 right-3 z-20 p-2 bg-black/60 rounded-full text-white hover:bg-burgundy transition"
              aria-label="Close video"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Video Player Section */}
            <div className="relative w-full md:w-3/5 bg-black flex items-center justify-center aspect-[9/16] md:aspect-auto max-h-[60vh] md:max-h-[85vh]">
              <video
                src={activeVideo.videoUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            </div>

            {/* "Shop This Look" Sidebar */}
            <div className="w-full md:w-2/5 p-6 bg-white flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-center gap-2 text-champagne text-xs font-semibold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Featured Couture Edit</span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-burgundy">{activeVideo.title}</h3>
                {activeVideo.description && (
                  <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
                    {activeVideo.description}
                  </p>
                )}

                {/* Linked Product Card */}
                {activeVideo.product ? (
                  <div className="mt-6 p-4 rounded-xl border border-rose-light bg-blush/20 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Featured in Video
                    </span>
                    <div className="flex items-center gap-3">
                      {activeVideo.product.images?.[0]?.url && (
                        <div className="relative w-16 h-20 rounded-lg overflow-hidden border border-rose-light shrink-0 bg-white">
                          <Image
                            src={activeVideo.product.images[0].url}
                            alt={activeVideo.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div>
                        <h4 className="font-serif text-sm font-bold text-ink">
                          {activeVideo.product.name}
                        </h4>
                        <p className="font-mono text-sm font-semibold text-burgundy mt-1">
                          ₹{Number(activeVideo.product.price || activeVideo.product.basePrice).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/product/${activeVideo.product.slug}`}
                      className="w-full py-2 px-3 bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition shadow-xs"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>View Product Details</span>
                      <ExternalLink className="w-3.5 h-3.5 ml-1" />
                    </Link>
                  </div>
                ) : (
                  <div className="mt-6 p-4 rounded-xl border border-[var(--line)] bg-[var(--bg2)] text-xs text-[var(--text-muted)]">
                    Custom bespoke creation by Piyush Jethani. Enquire via WhatsApp for custom sizing and fabric selection.
                  </div>
                )}
              </div>

              {/* Concierge CTA */}
              <div className="mt-6 pt-4 border-t border-rose-light">
                <a
                  href={`https://wa.me/919829356967?text=${encodeURIComponent(
                    `Hello Muskan Collection, I saw the video "${activeVideo.title}" and would love to enquire about pricing and customization options.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
