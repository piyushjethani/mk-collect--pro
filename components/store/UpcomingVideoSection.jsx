'use client';

import { useState, useRef, useEffect } from 'react';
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
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [expandProgress, setExpandProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const current = items[activeIndex] || items[0];

  // Sync mobile width baseline
  useEffect(() => {
    const checkWidth = () => setIsMobile(window.innerWidth <= 900);
    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);

  // Scroll-expanding .film effect from Aurelia reference
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            const scrollable = rect.height - window.innerHeight;
            if (scrollable > 0) {
              const p = Math.min(1, Math.max(0, -rect.top / scrollable));
              // Ease-in-out quad from Aurelia script
              const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
              setExpandProgress(eased);
            }
          }
          ticking = false;
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keep playback synced when active video changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
      videoRef.current.play().catch(() => {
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

  const w0 = isMobile ? 88 : 66;
  const h0 = 72;
  const cardWidth = `${w0 + (100 - w0) * expandProgress}%`;
  const cardHeight = `${h0 + (100 - h0) * expandProgress}%`;
  const cardRadius = `${28 * (1 - expandProgress)}px`;

  return (
    <section
      id="film"
      ref={containerRef}
      aria-label="Upcoming Collection Film"
      className="relative w-full h-[185vh] bg-[#fbf9f6] p-0"
    >
      <div className="sticky top-0 h-screen grid place-items-center overflow-hidden">
        <div
          className="relative overflow-hidden text-[#fbf9f6] bg-[#1a1816] will-change-[width,height]"
          style={{
            width: cardWidth,
            height: cardHeight,
            borderRadius: cardRadius,
          }}
        >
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
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none brightness-[0.82]"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />

          {/* Cinematic Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/45 pointer-events-none" />

          {/* Centered Eyebrow & Title matching .cap-line */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center z-20 px-6 pointer-events-none">
            {current.badge && (
              <span className="cap text-[#fbf9f6]/90 block mb-2.5">
                {current.badge}
              </span>
            )}
            <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-[0.22em] text-[#fbf9f6] uppercase drop-shadow-sm">
              {current.title}
            </h2>
          </div>

          {/* Bottom Editorial Bar matching .film .cc */}
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 md:p-12 z-20 flex flex-wrap justify-between items-end gap-5">
            <div className="max-w-[38ch]">
              {current.subtitle && (
                <p className="font-serif italic text-lg sm:text-2xl md:text-3xl font-normal leading-[1.2] text-[#fbf9f6]">
                  &ldquo;{current.subtitle}&rdquo;
                </p>
              )}

              {/* Minimal Play / Sound Controls inline */}
              <div className="flex items-center gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-8 h-8 rounded-full border border-[#fbf9f6]/40 hover:border-[#fbf9f6] text-[#fbf9f6] flex items-center justify-center transition-colors backdrop-blur-xs"
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={toggleSound}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#fbf9f6]/40 hover:border-[#fbf9f6] text-[#fbf9f6] cap text-[9px] transition-colors backdrop-blur-xs"
                  aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="w-3 h-3" />
                      <span>Sound Off</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3 h-3 text-[#b08d4f]" />
                      <span>Sound On</span>
                    </>
                  )}
                </button>

                {items.length > 1 && (
                  <div className="flex items-center gap-1.5 ml-2">
                    {items.map((v, i) => (
                      <button
                        key={v.id || i}
                        type="button"
                        onClick={() => setActiveIndex(i)}
                        className={`h-[2px] transition-all duration-300 ${
                          activeIndex === i ? 'w-6 bg-[#fbf9f6]' : 'w-2 bg-[#fbf9f6]/40'
                        }`}
                        aria-label={`Switch teaser ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {current.ctaText && (
              <Link href={current.ctaUrl || '/collections'} className="atelier-btn-ghost">
                {current.ctaText}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
