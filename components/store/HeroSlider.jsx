'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function HeroSlider({ banners = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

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

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  useEffect(() => {
    if (activeBanners.length <= 1 || isPaused) return;

    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
    }, 6500);

    return () => clearInterval(timerRef.current);
  }, [activeBanners.length, isPaused]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="relative w-full h-[min(82vh,780px)] min-h-[460px] overflow-hidden bg-[#1a1816]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {activeBanners.map((banner, idx) => {
        const isActive = idx === currentIndex;
        return (
          <div
            key={banner.id || idx}
            className={`absolute inset-0 grid place-items-center text-center text-[#fbf9f6] transition-opacity duration-[1200ms] ease-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Background Image / Video with Ken Burns Scale */}
            <div
              className={`absolute inset-0 transition-transform duration-[7000ms] ease-linear ${
                isActive ? 'scale-100' : 'scale-[1.06]'
              }`}
            >
              {banner.type === 'VIDEO' && banner.videoUrl ? (
                <video
                  src={banner.videoUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover brightness-[0.76]"
                />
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
      {activeBanners.length > 1 && (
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

      {/* Aurelia Thin Horizontal Hairline Indicators */}
      {activeBanners.length > 1 && (
        <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2.5 z-20">
          {activeBanners.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className="py-1.5 px-0 group"
              aria-label={`Go to slide ${idx + 1}`}
            >
              <span
                className={`block w-7 h-[2px] transition-colors duration-300 ${
                  idx === currentIndex
                    ? 'bg-[#fbf9f6]'
                    : 'bg-[#fbf9f6]/45 group-hover:bg-[#fbf9f6]/75'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
