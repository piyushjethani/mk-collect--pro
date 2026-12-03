'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Video as VideoIcon,
  Image as ImageIcon,
} from 'lucide-react';

const DEFAULT_UPCOMING = [
  {
    id: 'default-upcoming',
    title: 'BECOMING',
    subtitle: 'A regal couture preview. Where heritage craftsmanship meets modern bridal silhouettes.',
    badge: 'UPCOMING COLLECTION',
    mediaType: 'VIDEO',
    template: 'CINEMATIC_CENTER',
    videoUrl: '/videos/upcoming-becoming.mp4',
    thumbnailUrl: '/videos/upcoming-becoming-poster.jpg',
    galleryUrls: [],
    ctaText: 'VIEW THE COLLECTION',
    ctaUrl: '/collections',
  },
];

export default function UpcomingVideoSection({ videos = [] }) {
  const campaigns = videos && videos.length > 0 ? videos : DEFAULT_UPCOMING;

  // Flatten campaign entries + attached galleryUrls into seamless multi-media slides
  const slides = useMemo(() => {
    const flattened = [];
    campaigns.forEach((c) => {
      const baseMeta = {
        title: c.title || 'BECOMING',
        subtitle: c.subtitle || '',
        badge: c.badge || 'UPCOMING COLLECTION',
        template: c.template || 'CINEMATIC_CENTER',
        ctaText: c.ctaText || 'VIEW THE COLLECTION',
        ctaUrl: c.ctaUrl || '/collections',
      };

      if (c.mediaType === 'PHOTO' && c.thumbnailUrl) {
        flattened.push({
          ...baseMeta,
          key: `${c.id}-main-photo`,
          type: 'PHOTO',
          url: c.thumbnailUrl,
          poster: c.thumbnailUrl,
          caption: c.subtitle,
        });
      } else if (c.videoUrl) {
        flattened.push({
          ...baseMeta,
          key: `${c.id}-main-video`,
          type: 'VIDEO',
          url: c.videoUrl,
          poster: c.thumbnailUrl || null,
          caption: c.subtitle,
        });
      }

      if (Array.isArray(c.galleryUrls)) {
        c.galleryUrls.forEach((g, idx) => {
          if (!g || !g.url) return;
          flattened.push({
            ...baseMeta,
            key: `${c.id}-gal-${idx}`,
            type: g.type === 'VIDEO' ? 'VIDEO' : 'PHOTO',
            url: g.url,
            poster: g.thumbnailUrl || c.thumbnailUrl || null,
            caption: g.caption || c.subtitle,
          });
        });
      }
    });

    return flattened.length > 0
      ? flattened
      : [
          {
            key: 'fallback',
            title: 'BECOMING',
            subtitle: 'A regal couture preview. Where heritage craftsmanship meets modern bridal silhouettes.',
            badge: 'UPCOMING COLLECTION',
            template: 'CINEMATIC_CENTER',
            type: 'VIDEO',
            url: '/videos/upcoming-becoming.mp4',
            poster: '/videos/upcoming-becoming-poster.jpg',
            ctaText: 'VIEW THE COLLECTION',
            ctaUrl: '/collections',
          },
        ];
  }, [campaigns]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [canHover, setCanHover] = useState(false);

  const videoRef = useRef(null);
  const sectionRef = useRef(null);
  const startedByHoverRef = useRef(false);

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const current = slides[safeIndex];
  const template = campaigns[0]?.template || current?.template || 'CINEMATIC_CENTER';
  const isVideoSlide = current?.type === 'VIDEO';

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
        .then(() => setIsPlaying(true))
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

  useEffect(() => {
    startedByHoverRef.current = false;
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [safeIndex, current?.url]);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!canHover || !isVideoSlide) return;
    if (videoRef.current && videoRef.current.paused) {
      startedByHoverRef.current = true;
      safePlay(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (!canHover || !isVideoSlide) return;
    if (startedByHoverRef.current) {
      startedByHoverRef.current = false;
      safePause();
    }
  };

  const handleManualTogglePlay = (e) => {
    if (e) e.stopPropagation();
    if (!isVideoSlide) return;
    const video = videoRef.current;
    if (!video) return;
    startedByHoverRef.current = false;

    if (video.paused) safePlay(false);
    else safePause();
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

  const handleNextSlide = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrevSlide = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  if (!current) return null;

  const showPlayOverlay = isVideoSlide && (!isPlaying || isHovered);

  const renderStageMedia = () => (
    <>
      {isVideoSlide ? (
        <video
          ref={videoRef}
          key={current.key}
          src={current.url}
          poster={current.poster || undefined}
          preload="metadata"
          muted={isMuted}
          loop
          playsInline
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.015] motion-reduce:transform-none"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      ) : (
        <Image
          key={current.key}
          src={current.url}
          alt={current.caption || current.title}
          fill
          unoptimized={String(current.url).startsWith('/uploads')}
          sizes="100vw"
          className="object-cover object-center transition-transform duration-[2500ms] ease-out group-hover:scale-[1.03]"
        />
      )}

      {/* Atmospheric Dark, Warm Brown & Champagne Gold Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#111111]/85 via-[#241b13]/38 to-[#111111]/55 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(184,155,101,0.16)_0%,rgba(17,17,17,0.45)_78%)] pointer-events-none"
      />
    </>
  );

  // TEMPLATE 2: SPLIT_SHOWCASE
  if (template === 'SPLIT_SHOWCASE') {
    return (
      <section
        id="film"
        ref={sectionRef}
        aria-label="Becoming Luxury Campaign"
        className="w-full bg-[#111111] text-[#FFFFFF] border-t border-[#26231F]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[540px] lg:min-h-[680px]">
          <div
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={handleManualTogglePlay}
            className="group relative min-h-[380px] sm:min-h-[480px] lg:min-h-full overflow-hidden cursor-pointer select-none"
          >
            {renderStageMedia()}

            {isVideoSlide && (
              <div
                className={`absolute inset-0 z-20 flex items-center justify-center transition-all duration-300 ${
                  showPlayOverlay ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
                }`}
              >
                <button
                  type="button"
                  onClick={handleManualTogglePlay}
                  className="w-16 h-16 rounded-full border border-white/70 bg-[#111111]/45 backdrop-blur-md text-white hover:bg-white hover:text-[#111111] flex items-center justify-center transition-all duration-300"
                  aria-label={isPlaying ? 'Pause film' : 'Play film'}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                </button>
              </div>
            )}

            {isVideoSlide && (
              <button
                type="button"
                onClick={handleToggleSound}
                className="absolute bottom-5 right-5 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/45 bg-[#111111]/55 backdrop-blur-md text-white hover:bg-white hover:text-[#111111] cap text-xs transition-all"
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#B89B65]" />}
                <span>{isMuted ? 'Muted' : 'Sound On'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12 lg:py-16 space-y-6 bg-[#111111]">
            {current.badge && (
              <span className="cap text-xs tracking-[0.28em] text-[#B89B65]">
                {current.badge}
              </span>
            )}
            <h2 className="font-serif text-[clamp(36px,5vw,64px)] font-normal tracking-[0.22em] text-[#FFFFFF] uppercase leading-none">
              {current.title}
            </h2>
            {current.caption && (
              <p className="text-sm sm:text-base text-[#DDD6CA]/85 font-light max-w-md leading-relaxed">
                {current.caption}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href={current.ctaUrl || '/collections'} className="atelier-btn-ghost">
                {current.ctaText || 'VIEW THE COLLECTION'}
              </Link>
              {slides.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    className="w-10 h-10 rounded-full border border-white/30 text-white hover:border-[#B89B65] hover:text-[#B89B65] grid place-items-center transition-colors"
                    aria-label="Previous campaign slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    className="w-10 h-10 rounded-full border border-white/30 text-white hover:border-[#B89B65] hover:text-[#B89B65] grid place-items-center transition-colors"
                    aria-label="Next campaign slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // TEMPLATE 1 (CINEMATIC_CENTER), TEMPLATE 3 (LOOKBOOK_GALLERY), TEMPLATE 4 (MINIMAL_POSTER)
  const isMinimalPoster = template === 'MINIMAL_POSTER';
  const isLookbookGallery = template === 'LOOKBOOK_GALLERY';

  return (
    <section
      id="film"
      ref={sectionRef}
      aria-label="Becoming Luxury Campaign Film"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleManualTogglePlay}
      className="group relative w-full h-[64vh] sm:h-[74vh] lg:h-[85vh] min-h-[450px] max-h-[840px] bg-[#111111] overflow-hidden cursor-pointer select-none"
    >
      {renderStageMedia()}

      {/* Overlay Layout */}
      {isMinimalPoster ? (
        <div className="absolute inset-0 z-20 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
          <div className="flex justify-end">
            {isVideoSlide && (
              <button
                type="button"
                onClick={handleManualTogglePlay}
                className="w-12 h-12 rounded-full border border-white/55 bg-[#111111]/45 backdrop-blur-md text-white hover:bg-white hover:text-[#111111] flex items-center justify-center transition-all"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>
            )}
          </div>

          <div className="max-w-xl space-y-3" onClick={(e) => e.stopPropagation()}>
            {current.badge && (
              <span className="cap text-xs tracking-[0.28em] text-[#B89B65] block">
                {current.badge}
              </span>
            )}
            <h2 className="font-serif text-[clamp(36px,5.5vw,68px)] font-normal tracking-[0.24em] text-[#FFFFFF] uppercase leading-none">
              {current.title}
            </h2>
            {current.caption && (
              <p className="text-sm text-[#FFFFFF]/85 font-light">{current.caption}</p>
            )}
            <div className="pt-2">
              <Link href={current.ctaUrl || '/collections'} className="atelier-btn-ghost">
                {current.ctaText || 'VIEW THE COLLECTION'}
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6">
          {current.badge && (
            <span className="cap text-xs sm:text-xs tracking-[0.28em] text-[#B89B65] mb-3">
              {current.badge}
            </span>
          )}

          <h2 className="font-serif text-[clamp(36px,6.5vw,76px)] font-normal tracking-[0.26em] text-[#FFFFFF] uppercase leading-none drop-shadow-sm">
            {current.title}
          </h2>

          {isVideoSlide ? (
            <div
              className={`my-6 sm:my-7 transition-all duration-300 ease-out motion-reduce:transition-none ${
                showPlayOverlay ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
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
          ) : (
            <div className="my-5 h-px w-16 bg-[#B89B65]/75" />
          )}

          <Link
            href={current.ctaUrl || '/collections'}
            onClick={(e) => e.stopPropagation()}
            className="atelier-btn-ghost"
          >
            {current.ctaText || 'VIEW THE COLLECTION'}
          </Link>
        </div>
      )}

      {/* Side Arrows if Multi-Slide */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrevSlide}
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-white/35 bg-[#111111]/40 text-white hover:bg-white hover:text-[#111111] grid place-items-center transition-all"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextSlide}
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-white/35 bg-[#111111]/40 text-white hover:bg-white hover:text-[#111111] grid place-items-center transition-all"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Bottom Campaign Note */}
      {!isMinimalPoster && !isLookbookGallery && current.caption && (
        <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-10 z-20 max-w-[36ch] hidden sm:block pointer-events-none">
          <p className="font-serif italic text-base md:text-lg text-[#FFFFFF]/85 font-light leading-snug drop-shadow-sm">
            &ldquo;{current.caption}&rdquo;
          </p>
        </div>
      )}

      {/* Bottom Strip: Interactive Reel Thumbnails (LOOKBOOK_GALLERY) OR Hairline Dots */}
      {slides.length > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 max-w-[75vw] overflow-x-auto px-2"
        >
          {isLookbookGallery
            ? slides.map((s, idx) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative w-14 h-10 sm:w-16 sm:h-11 rounded overflow-hidden border transition-all shrink-0 bg-black ${
                    safeIndex === idx
                      ? 'border-[#B89B65] ring-1 ring-[#B89B65] scale-105'
                      : 'border-white/40 opacity-75 hover:opacity-100'
                  }`}
                  aria-label={`Select campaign media ${idx + 1}`}
                >
                  {s.type === 'PHOTO' || s.poster ? (
                    <Image
                      src={s.type === 'PHOTO' ? s.url : s.poster}
                      alt=""
                      fill
                      unoptimized={String(s.type === 'PHOTO' ? s.url : s.poster).startsWith('/uploads')}
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white">
                      <VideoIcon className="w-3.5 h-3.5 text-[#B89B65]" />
                    </div>
                  )}
                  <span className="absolute bottom-0.5 right-0.5 text-white drop-shadow">
                    {s.type === 'VIDEO' ? (
                      <VideoIcon className="w-2.5 h-2.5" />
                    ) : (
                      <ImageIcon className="w-2.5 h-2.5" />
                    )}
                  </span>
                </button>
              ))
            : slides.map((s, idx) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`h-[2.5px] rounded-full transition-all duration-300 ${
                    safeIndex === idx
                      ? 'w-8 bg-[#FFFFFF]'
                      : 'w-3 bg-[#FFFFFF]/40 hover:bg-[#B89B65]'
                  }`}
                  aria-label={`Play upcoming slide ${idx + 1}`}
                />
              ))}
        </div>
      )}

      {/* Bottom-Right Mute Control (when active slide is VIDEO) */}
      {isVideoSlide && (
        <button
          type="button"
          onClick={handleToggleSound}
          className="absolute bottom-5 right-5 sm:bottom-8 sm:right-10 z-30 inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#FFFFFF]/45 bg-[#111111]/50 backdrop-blur-md text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#111111] cap text-xs tracking-[0.2em] transition-all duration-300"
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
      )}
    </section>
  );
}
