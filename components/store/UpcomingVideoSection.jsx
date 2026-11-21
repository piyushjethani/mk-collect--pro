'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Volume2, VolumeX, Play, Pause, Sparkles } from 'lucide-react';

const DEFAULT_UPCOMING = [
  {
    id: 'default-upcoming',
    title: 'BECOMING',
    subtitle: 'A regal couture preview. Where heritage craftsmanship meets modern bridal silhouettes.',
    badge: 'UPCOMING COLLECTION',
    videoUrl: '/videos/upcoming-becoming.mp4',
    thumbnailUrl: '/videos/upcoming-becoming-poster.jpg',
    ctaText: 'VIEW THE COLLECTION',
    ctaUrl: '/collections',
  },
];

export default function UpcomingVideoSection({ videos = [] }) {
  const items = videos && videos.length > 0 ? videos : DEFAULT_UPCOMING;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef(null);

  const current = items[activeIndex] || items[0];

  // Keep playback synced when active video changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
      videoRef.current.play().catch(() => {
        // Autoplay may be restricted by browser until user interaction
        setIsPlaying(false);
      });
    }
  }, [activeIndex, isMuted]);

  const toggleSound = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const togglePlay = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  if (!current) return null;

  return (
    <section className="relative w-full bg-ink overflow-hidden border-t border-b border-burgundy/30">
      {/* Video Viewport Container */}
      <div className="relative w-full h-[520px] sm:h-[620px] md:h-[720px] lg:h-[820px] max-h-[92vh] flex items-center justify-center">
        {/* Background Video */}
        <video
          ref={videoRef}
          key={current.videoUrl}
          src={current.videoUrl}
          poster={current.thumbnailUrl || undefined}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none brightness-[0.88] contrast-[1.05]"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        {/* Cinematic Vignette & Ambient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/60 pointer-events-none" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-black/70 pointer-events-none" />

        {/* Content Overlay */}
        <div className="relative z-20 flex flex-col items-center justify-end text-center px-4 sm:px-6 md:px-8 pb-14 sm:pb-20 md:pb-24 max-w-4xl mx-auto h-full">
          {/* Badge */}
          {current.badge && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-3 sm:mb-4 animate-in fade-in duration-700">
              <Sparkles className="w-3.5 h-3.5 text-champagne" />
              <span className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.3em] text-white/95">
                {current.badge}
              </span>
            </div>
          )}

          {/* Title (Matching Editorial Reference "BECOMING") */}
          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-[0.2em] sm:tracking-[0.25em] text-white uppercase drop-shadow-md mb-2 sm:mb-3">
            {current.title}
          </h2>

          {/* Subtitle / Description */}
          {current.subtitle && (
            <p className="font-serif italic text-xs sm:text-sm md:text-base text-white/85 max-w-xl font-light mb-6 sm:mb-8 leading-relaxed drop-shadow">
              {current.subtitle}
            </p>
          )}

          {/* CTA Button */}
          {current.ctaText && (
            <div className="mt-1">
              <Link
                href={current.ctaUrl || '/collections'}
                className="group inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 rounded-full bg-white/90 hover:bg-white text-ink hover:text-burgundy text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 border border-white/40 backdrop-blur-sm"
              >
                <span>{current.ctaText}</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
              </Link>
            </div>
          )}

          {/* If multiple upcoming videos: indicator tabs */}
          {items.length > 1 && (
            <div className="flex items-center gap-2 mt-8">
              {items.map((v, i) => (
                <button
                  key={v.id || i}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    activeIndex === i ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                  aria-label={`Switch to upcoming teaser ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Media Controls Bar (Floating bottom corners) */}
        <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 z-30 flex items-center gap-2">
          {/* Play / Pause Toggle */}
          <button
            type="button"
            onClick={togglePlay}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/50 hover:bg-black/75 text-white/90 hover:text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-200 shadow-lg"
            aria-label={isPlaying ? 'Pause runway video' : 'Play runway video'}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>
        </div>

        <div className="absolute bottom-4 sm:bottom-6 right-4 sm:right-6 z-30 flex items-center gap-2">
          {/* Sound Mute / Unmute Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-black/50 hover:bg-black/75 text-white/90 hover:text-white border border-white/20 backdrop-blur-md text-xs font-medium transition-all duration-200 shadow-lg"
            aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-white/80" />
                <span className="text-[11px] uppercase tracking-wider hidden sm:inline">Sound Off</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-champagne animate-pulse" />
                <span className="text-[11px] uppercase tracking-wider text-champagne hidden sm:inline">Sound On</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
