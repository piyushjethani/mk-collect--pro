'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play } from 'lucide-react';
import VideoModal from './VideoModal';

export default function VideoShowcase({ videos = [] }) {
  const [activeVideo, setActiveVideo] = useState(null);

  if (!videos || videos.length === 0) return null;

  return (
    <>
      <section className="py-14 sm:py-20 bg-white border-t border-rose-light/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-col items-center justify-center text-center mb-10 sm:mb-14">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 sm:w-20 h-[1px] bg-champagne" />
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-burgundy tracking-tight">
                Video Showcase
              </h2>
              <div className="w-12 sm:w-20 h-[1px] bg-champagne" />
            </div>
            <p className="font-serif italic text-xs sm:text-sm text-deep-rose max-w-md">
              Watch our regal silks and handcrafted ensembles twirl in motion
            </p>
          </div>

          {/* Video Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.slice(0, 6).map((v) => (
              <div
                key={v.id}
                onClick={() => setActiveVideo(v)}
                className="group relative aspect-[16/10] rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-rose transition-all duration-300 border border-rose-light/70 bg-ink"
              >
                {/* Thumbnail or Video Loop Preview */}
                {v.thumbnailUrl ? (
                  <Image
                    src={v.thumbnailUrl}
                    alt={v.title}
                    fill
                    unoptimized={v.thumbnailUrl.startsWith('/uploads')}
                    className="object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.75]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                ) : v.videoUrl ? (
                  <video
                    src={v.videoUrl}
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.75]"
                  />
                ) : (
                  <div className="w-full h-full bg-stone-900" />
                )}

                {/* Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-burgundy/90 group-hover:bg-burgundy text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-all duration-300 border border-champagne/40">
                    <Play className="w-6 h-6 fill-white ml-0.5" />
                  </div>
                </div>

                {/* Title */}
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <h3 className="font-serif text-sm sm:text-base font-bold line-clamp-1 group-hover:text-champagne transition-colors">
                    {v.title}
                  </h3>
                  {v.description && (
                    <p className="text-xs text-white/70 line-clamp-1 font-light mt-0.5">
                      {v.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* View All Videos Link */}
          <div className="mt-10 text-center">
            <Link
              href="/videos"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-burgundy hover:text-deep-rose tracking-wider uppercase"
            >
              <span>View All Videos →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Video Modal Player */}
      <VideoModal
        isOpen={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        video={activeVideo}
      />
    </>
  );
}
