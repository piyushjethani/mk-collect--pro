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
      <section className="py-[clamp(56px,9vw,120px)] px-4 sm:px-8 lg:px-14 bg-[#f1ece4]/55 border-t border-[#ddd5c9]">
        <div className="max-w-7xl mx-auto">
          {/* Aurelia Centered Heading */}
          <div className="text-center rv">
            <span className="cap text-[#b08d4f] block mb-2">Atelier Reels</span>
            <h2 className="font-serif text-[clamp(28px,4vw,44px)] font-normal tracking-[0.02em] text-[#1a1816]">
              Video Showcase
            </h2>
            <p className="max-w-[46ch] mx-auto mt-3 text-[#6f6a63] text-sm sm:text-[15px] font-light">
              Watch our regal silks and handcrafted ensembles twirl in motion.
            </p>
          </div>

          {/* Minimalist Video Gallery Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-11 rv">
            {videos.slice(0, 6).map((v) => (
              <div
                key={v.id}
                onClick={() => setActiveVideo(v)}
                className="group relative aspect-[16/10] rounded-[12px] overflow-hidden cursor-pointer border border-[#ddd5c9] bg-[#1a1816]"
              >
                {v.thumbnailUrl ? (
                  <Image
                    src={v.thumbnailUrl}
                    alt={v.title}
                    fill
                    unoptimized={v.thumbnailUrl.startsWith('/uploads')}
                    className="object-cover group-hover:scale-105 transition-transform duration-[800ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] brightness-[0.8]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                ) : v.videoUrl ? (
                  <video
                    src={v.videoUrl}
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[800ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] brightness-[0.8]"
                  />
                ) : (
                  <div className="w-full h-full bg-[#1a1816]" />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                {/* Minimalist Frosted Play Trigger */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#fbf9f6]/90 group-hover:bg-[#1a1816] text-[#1a1816] group-hover:text-[#fbf9f6] border border-[#fbf9f6] flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Title */}
                <div className="absolute bottom-4 left-4 right-4 text-[#fbf9f6]">
                  <h3 className="font-serif text-lg font-normal line-clamp-1 group-hover:text-[#b08d4f] transition-colors">
                    {v.title}
                  </h3>
                  {v.description && (
                    <p className="text-xs text-[#fbf9f6]/75 line-clamp-1 font-light mt-0.5">
                      {v.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Sharp Editorial Button */}
          <div className="mt-12 text-center rv">
            <Link href="/videos" className="atelier-btn">
              View All Videos
            </Link>
          </div>
        </div>
      </section>

      <VideoModal
        isOpen={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        video={activeVideo}
      />
    </>
  );
}
