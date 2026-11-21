'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const CELEBRITY_LOOKS = [
  {
    id: 'ananya-navya',
    celebrity: 'ANANYA PANDAY & NAVYA NAVELI NANDA',
    caption: 'Bespoke Silver Sequin Bustier & Ivory Pleated Saree',
    image: '/images/in-mc/ananya-navya.jpg',
    tag: 'Couture Saree Edit',
  },
  {
    id: 'sharvari-wagh',
    celebrity: 'SHARVARI WAGH',
    caption: 'Chartreuse Hand-Embroidered Saree & Micro Pearl Potli',
    image: '/images/in-mc/sharvari-wagh.jpg',
    tag: 'Festive Saree',
  },
  {
    id: 'kiara-advani',
    celebrity: 'KIARA ADVANI',
    caption: 'Ivory & Champagne Zari Embroidered Grand Lehenga',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&h=1600&q=85',
    tag: 'Bridal Atelier',
  },
  {
    id: 'kriti-sanon',
    celebrity: 'KRITI SANON',
    caption: 'Rose Gold Artisan Flare Kurta Ensemble',
    image: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=1200&h=1600&q=85',
    tag: 'Luxury Kurta Set',
  },
  {
    id: 'vaani-kapoor',
    celebrity: 'VAANI KAPOOR',
    caption: 'Ombre Metallic Sequin Gown with Cascading Train',
    image: '/images/in-mc/vaani-kapoor.jpg',
    tag: 'Red Carpet Gala',
  },
];

export default function InMCSection({ looks }) {
  const items = looks && looks.length > 0 ? looks : CELEBRITY_LOOKS;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);
  const count = items.length;

  // Next Slide (Infinite Loop)
  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % count);
  }, [count]);

  // Previous Slide (Infinite Loop)
  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  // Auto-slide every 4 seconds (4000 milliseconds)
  useEffect(() => {
    if (isPaused || count <= 1) return;

    const timer = setInterval(() => {
      handleNext();
    }, 4000);

    return () => clearInterval(timer);
  }, [isPaused, handleNext, count]);

  // Mobile Touch Swipe Handlers
  const handleTouchStart = (e) => {
    setTouchStartX(e.targetTouches[0].clientX);
    setTouchEndX(null);
  };

  const handleTouchMove = (e) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const distance = touchStartX - touchEndX;
    const isLeftSwipe = distance > 45;
    const isRightSwipe = distance < -45;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrev();
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  // Calculate relative position of each slide to current
  const getDiff = (idx) => {
    let diff = (idx - currentIndex + count) % count;
    if (diff > count / 2) diff -= count;
    return diff;
  };

  return (
    <section
      aria-label="In MC - Seen on Icons"
      className="w-full py-10 sm:py-14 lg:py-16 bg-offwhite/60 relative overflow-hidden select-none border-b border-rose-light/40"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Minimal Luxury Editorial Header (Matches Reference) */}
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="font-serif text-[11px] sm:text-xs uppercase tracking-[0.35em] text-deep-rose font-semibold mb-1.5">
            IN MC
          </h2>
          <p className="font-serif italic text-xs sm:text-sm text-ink/75 font-light tracking-wide">
            Where our designs meet iconic moments.
          </p>
        </div>

        {/* Carousel Container */}
        <div
          className="relative w-full h-[460px] sm:h-[540px] md:h-[600px] flex items-center justify-center"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Navigation Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 md:left-8 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-burgundy shadow-md border border-rose-light/70 flex items-center justify-center transition-all hover:scale-105 z-40 backdrop-blur-xs"
            aria-label="Previous celebrity slide"
          >
            <ChevronLeft className="w-5 h-5 text-burgundy stroke-[2]" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="absolute right-2 sm:right-4 md:right-8 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-burgundy shadow-md border border-rose-light/70 flex items-center justify-center transition-all hover:scale-105 z-40 backdrop-blur-xs"
            aria-label="Next celebrity slide"
          >
            <ChevronRight className="w-5 h-5 text-burgundy stroke-[2]" />
          </button>

          {/* Carousel Track */}
          <div className="relative w-full h-full flex items-center justify-center">
            {items.map((item, idx) => {
              const diff = getDiff(idx);
              const isCenter = diff === 0;
              const isVisible = Math.abs(diff) <= 2;

              if (!isVisible) return null;

              // Compute translate offset based on diff
              let translateXPercent = 0;
              let scale = 1;
              let zIndex = 10;
              let opacity = 1;

              if (diff === 0) {
                translateXPercent = 0;
                scale = 1;
                zIndex = 30;
                opacity = 1;
              } else if (diff === 1) {
                translateXPercent = 105;
                scale = 0.88;
                zIndex = 20;
                opacity = 0.85;
              } else if (diff === -1) {
                translateXPercent = -105;
                scale = 0.88;
                zIndex = 20;
                opacity = 0.85;
              } else if (diff === 2) {
                translateXPercent = 208;
                scale = 0.76;
                zIndex = 10;
                opacity = 0.45;
              } else if (diff === -2) {
                translateXPercent = -208;
                scale = 0.76;
                zIndex = 10;
                opacity = 0.45;
              }

              return (
                <div
                  key={item.id || idx}
                  onClick={() => !isCenter && setCurrentIndex(idx)}
                  className={`absolute top-0 left-1/2 -translate-x-1/2 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] flex flex-col items-center ${
                    isCenter ? 'cursor-default' : 'cursor-pointer hover:opacity-100'
                  }`}
                  style={{
                    transform: `translate(calc(-50% + ${translateXPercent}%), 0px) scale(${scale})`,
                    zIndex,
                    opacity,
                  }}
                >
                  {/* Portrait Card */}
                  <div
                    className={`relative w-[240px] sm:w-[300px] md:w-[360px] h-[370px] sm:h-[450px] md:h-[510px] rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-rose-light/60 transition-shadow duration-500 ${
                      isCenter
                        ? 'shadow-2xl shadow-burgundy/10 ring-1 ring-burgundy/20'
                        : 'shadow-md shadow-stone-900/5'
                    }`}
                  >
                    <Image
                      src={item.imageUrl || item.image}
                      alt={item.celebrity}
                      fill
                      sizes="(max-width: 640px) 240px, (max-width: 768px) 300px, 360px"
                      priority={isCenter}
                      className="object-cover object-top transition-transform duration-700"
                    />

                    {/* Subtle Gradient Shade at bottom for depth */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Celebrity Name & Caption (Minimal Typography Matching Reference) */}
                  <div className="w-[240px] sm:w-[300px] md:w-[360px] text-center mt-3 sm:mt-4 transition-opacity duration-500">
                    <h3 className="font-serif text-[10px] sm:text-[11px] md:text-xs uppercase tracking-[0.25em] text-ink font-semibold truncate px-2">
                      {item.celebrity}
                    </h3>
                    {item.caption && (
                      <p className="font-serif italic text-[10px] sm:text-[11px] text-deep-rose/80 font-light mt-0.5 truncate px-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Minimal Dot Indicators */}
        <div className="flex items-center justify-center gap-1.5 mt-4 sm:mt-6">
          {items.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentIndex === idx
                  ? 'w-6 bg-burgundy'
                  : 'w-1.5 bg-rose-light hover:bg-rose-gold'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
