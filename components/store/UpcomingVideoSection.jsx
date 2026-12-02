'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';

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
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [canHover, setCanHover] = useState(false);

  const videoRef = useRef(null);
  const sectionRef = useRef(null);
  const startedByHoverRef = useRef(false);

  const current = items[activeIndex] || items[0];

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncHover = () => setCanHover(mq.matches);
    syncHover();
    if (mq.addEventListener) {
      mq.addEventListener('change', syncHover);
      return () => mq.removeEventListener('change', syncHover);
    }
    mq.addListener(syncHover);
    return () => mq.removeListener(syncHover);
  }, []);

  const safePlay = useCallback((forceMute = false) => {
    const video = videoRef.current;
    if (!video) return;
    if (forceMute) {
      video.muted = true;
      setIsMuted(true);
    }
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          if (!video.muted) {
            video.muted = true;
            setIsMuted(true);
            video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
          } else {
            setIsPlaying(false);
          }
        });
    }
  }, []);

  const safePause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    setIsPlaying(false);
  }, []);

  // Pause automatically when scrolled outside viewport so only visible video plays
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && videoRef.current && !videoRef.current.paused) {
            startedByHoverRef.current = false;
            safePause();
          }
        });
      },
      { threshold: 0.05 }
    );

    io.observe(node);
    return () => io.disconnect();
  }, [safePause]);

  // Reset playback state when switching teasers
  useEffect(() => {
    startedByHoverRef.current = false;
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [activeIndex, current?.videoUrl]);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!canHover) return;
    if (videoRef.current && videoRef.current.paused) {
      startedByHoverRef.current = true;
      safePlay(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (!canHover) return;
    if (startedByHoverRef.current) {
      startedByHoverRef.current = false;
      safePause();
    }
  };

  const handleManualTogglePlay = (e) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    startedByHoverRef.current = false;

    if (video.paused) {
      safePlay(false);
    } else {
      safePause();
    }
  };

  const handleToggleSound = (e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      startedByHoverRef.current = false;
      safePlay(false);
    }
  };

  if (!current) return null;

  const showCenterControl = !isPlaying || isHovered;

  return (
    <section
      id="film"
      ref={sectionRef}
      aria-label="Becoming Luxury Campaign Film"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleManualTogglePlay}
      className="group relative w-full h-[64vh] sm:h-[74vh] lg:h-[85vh] min-h-[440px] max-h-[820px] bg-[#111111] overflow-hidden cursor-pointer select-none"
    >
      {/* Full-Width Responsive Cover Video */}
      <video
        ref={videoRef}
        key={current.videoUrl}
        src={current.videoUrl}
        poster={current.thumbnailUrl || undefined}
        preload="metadata"
        muted={isMuted}
        loop
        playsInline
        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.015] motion-reduce:transform-none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Cinematic Dark, Warm Brown & Champagne Gold Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#111111]/85 via-[#241b13]/40 to-[#111111]/55 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(184,155,101,0.16)_0%,rgba(17,17,17,0.48)_78%)] pointer-events-none"
      />

      {/* Centered Editorial Heading, Interactive Play/Pause Trigger & CTA */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6">
        {current.badge && (
          <span className="cap text-[10px] sm:text-[11px] tracking-[0.28em] text-[#B89B65] mb-3 transition-opacity duration-500">
            {current.badge}
          </span>
        )}

        <h2 className="font-serif text-[clamp(36px,6.5vw,76px)] font-normal tracking-[0.26em] text-[#FFFFFF] uppercase leading-none drop-shadow-sm">
          {current.title || 'BECOMING'}
        </h2>

        {/* Centered Play / Pause Medallion with Smooth Fade Transition */}
        <div
          className={`my-6 sm:my-7 transition-all duration-300 ease-out motion-reduce:transition-none ${
            showCenterControl
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-95 pointer-events-none'
          }`}
        >
          <button
            type="button"
            onClick={handleManualTogglePlay}
            className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full border border-[#FFFFFF]/70 bg-[#111111]/40 backdrop-blur-md text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#111111] hover:border-[#FFFFFF] flex items-center justify-center transition-all duration-300 shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
            aria-label={isPlaying ? 'Pause campaign film' : 'Play campaign film'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]" />
            ) : (
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
            )}
          </button>
        </div>

        <Link
          href={current.ctaUrl || '/collections'}
          onClick={(e) => e.stopPropagation()}
          className="atelier-btn-ghost"
        >
          {current.ctaText || 'VIEW THE COLLECTION'}
        </Link>
      </div>

      {/* Bottom Campaign Note & Teaser Switchers */}
      <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-10 z-20 max-w-[36ch] hidden sm:block pointer-events-none">
        {current.subtitle && (
          <p className="font-serif italic text-base md:text-lg text-[#FFFFFF]/85 font-light leading-snug drop-shadow-sm">
            &ldquo;{current.subtitle}&rdquo;
          </p>
        )}
      </div>

      {items.length > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2"
        >
          {items.map((v, idx) => (
            <button
              key={v.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-[2.5px] rounded-full transition-all duration-300 ${
                activeIndex === idx ? 'w-8 bg-[#FFFFFF]' : 'w-3 bg-[#FFFFFF]/40 hover:bg-[#B89B65]'
              }`}
              aria-label={`Play upcoming teaser ${idx + 1}`}
            />
          ))}
        </div>
      )}

      {/* Bottom-Right Mute / Unmute Control */}
      <button
        type="button"
        onClick={handleToggleSound}
        className="absolute bottom-5 right-5 sm:bottom-8 sm:right-10 z-30 inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#FFFFFF]/45 bg-[#111111]/50 backdrop-blur-md text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#111111] cap text-[9.5px] tracking-[0.2em] transition-all duration-300"
        aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
      >
        {isMuted ? (
          <>
            <VolumeX className="w-3.5 h-3.5 stroke-[1.6]" />
            <span className="hidden sm:inline">Muted</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5 text-[#B89B65] stroke-[1.6]" />
            <span className="hidden sm:inline">Sound On</span>
          </>
        )}
      </button>
    </section>
  );
}
