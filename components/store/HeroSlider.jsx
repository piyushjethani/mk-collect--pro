'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';

const HERO_SLIDE_INTERVAL_MS = 2500;

export default function HeroSlider({ banners = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);

  const activeBanners =
    banners.length > 0
      ? banners
      : [
          {
            id: 'default-1',
            title: 'The Royal Couture Edit 2026',
            subtitle: 'Discover Timeless Ethnic Elegance Handcrafted in Pure Silk & Zari',
            ctaText: 'Explore Collection',
            ctaUrl: '/collections',
            imageUrl:
              'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1920&q=85',
          },
        ];

  const count = activeBanners.length;
  const effectivePaused = isPaused || isTouching || isTabHidden || count <= 1;

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % count);
  }, [count]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    const handleVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    if (effectivePaused) return;

    const timer = setInterval(() => {
      handleNext();
    }, HERO_SLIDE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [effectivePaused, handleNext, currentIndex]);

  const handleTouchStart = (e) => {
    setIsTouching(true);
    setTouchStartX(e.targetTouches[0].clientX);
    setTouchEndX(null);
  };

  const handleTouchMove = (e) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    setIsTouching(false);
    if (touchStartX !== null && touchEndX !== null) {
      const distance = touchStartX - touchEndX;
      if (distance > 45) handleNext();
      else if (distance < -45) handlePrev();
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="relative w-full h-[min(82vh,780px)] min-h-[460px] overflow-hidden bg-[#111111]"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {activeBanners.map((banner, idx) => {
        const isActive = idx === currentIndex;
        return (
          <div
            key={banner.id || idx}
            className={`absolute inset-0 grid place-items-center text-center text-[#fbf9f6] transition-all duration-[800ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
              isActive
                ? 'opacity-100 translate-x-0 z-10'
                : 'opacity-0 pointer-events-none z-0'
            }`}
          >
            {/* Background Image / Video with Ken Burns Scale */}
            <div
              className={`absolute inset-0 transition-transform duration-[2800ms] ease-linear ${
                isActive ? 'scale-100' : 'scale-[1.05]'
              }`}
            >
              {banner.type === 'VIDEO' && banner.videoUrl ? (
                isActive ? (
                  <video
                    src={banner.videoUrl}
                    poster={banner.imageUrl || undefined}
                    preload="metadata"
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover brightness-[0.76]"
                  />
                ) : (
                  <div className="w-full h-full bg-[#111111]" />
                )
              ) : banner.imageUrl ? (
                <Image
                  src={banner.imageUrl}
                  alt={banner.title}
                  fill
                  unoptimized={banner.imageUrl.startsWith('/uploads')}
                  className="object-cover object-top brightness-[0.76]"
                  priority={idx === 0}
                  sizes="100vw"
                />
              ) : (
                <div className="w-full h-full bg-[#1a1816]" />
              )}
              {/* Soft Atmospheric Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-black/35" />
            </div>

            {/* Centered Editorial Copy */}
            <div className="relative z-20 px-6 max-w-4xl mx-auto">
              <span className="cap text-[#fbf9f6]/90 block">
                Muskan Couture · Est. 2015
              </span>
              <h1 className="font-serif text-[clamp(38px,7.5vw,88px)] font-normal leading-[1.02] tracking-[0.02em] text-[#fbf9f6] mt-3.5 mb-5 drop-shadow-sm">
                {banner.title}
              </h1>
              {banner.subtitle && (
                <p className="text-sm sm:text-base text-[#fbf9f6]/85 font-light max-w-xl mx-auto mb-7 leading-relaxed">
                  {banner.subtitle}
                </p>
              )}
              <Link
                href={banner.ctaUrl || '/collections'}
                className="atelier-btn-ghost"
              >
                {banner.ctaText ? banner.ctaText.replace('→', '').trim() : 'Explore Collection'}
              </Link>
            </div>
          </div>
        );
      })}

      {/* Minimalist Side Navigation Arrows */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 text-white/85 hover:text-white text-3xl font-light z-20 transition-colors grid place-items-center"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 text-white/85 hover:text-white text-3xl font-light z-20 transition-colors grid place-items-center"
            aria-label="Next slide"
          >
            ›
          </button>
        </>
      )}

      {/* Aurelia Thin Horizontal Hairline Timer Indicators */}
      {count > 1 && (
        <div className="absolute bottom-6 left-0 right-0 flex items-center justify-center gap-3 z-20 px-4">
          <div className="flex items-center gap-2">
            {activeBanners.map((_, idx) => {
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className="py-2 px-0 group"
                  aria-label={`Go to slide ${idx + 1}`}
                >
                  {isCurrent ? (
                    <span className="block w-11 h-[2.5px] bg-[#fbf9f6]/30 overflow-hidden relative rounded-full">
                      <span
                        key={`${currentIndex}-${isPaused}`}
                        className="absolute inset-0 bg-[#fbf9f6] origin-left"
                        style={{
                          animation: `mc-timer-progress ${HERO_SLIDE_INTERVAL_MS}ms linear forwards`,
                          animationPlayState: effectivePaused ? 'paused' : 'running',
                        }}
                      />
                    </span>
                  ) : (
                    <span className="block w-6 h-[2px] bg-[#fbf9f6]/40 group-hover:bg-[#fbf9f6]/75 transition-colors duration-300 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="w-7 h-7 rounded-full border border-[#fbf9f6]/35 bg-black/25 backdrop-blur-sm text-[#fbf9f6]/85 hover:text-white hover:border-[#fbf9f6] grid place-items-center transition-colors"
            aria-label={isPaused ? 'Resume hero slideshow' : 'Pause hero slideshow'}
            title={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
          >
            {isPaused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
          </button>
        </div>
      )}
    </section>
  );
}
