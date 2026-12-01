'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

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
    image:
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&h=1600&q=85',
    tag: 'Bridal Atelier',
  },
  {
    id: 'kriti-sanon',
    celebrity: 'KRITI SANON',
    caption: 'Rose Gold Artisan Flare Kurta Ensemble',
    image:
      'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=1200&h=1600&q=85',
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

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % count);
  }, [count]);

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
    if (distance > 45) {
      handleNext();
    } else if (distance < -45) {
      handlePrev();
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  const getDiff = (idx) => {
    let diff = (idx - currentIndex + count) % count;
    if (diff > count / 2) diff -= count;
    return diff;
  };

  return (
    <section
      id="house"
      aria-label="In MC - Seen on Icons"
      className="w-full py-[clamp(56px,8vw,110px)] px-4 sm:px-8 lg:px-14 bg-[#fbf9f6] relative overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto">
        {/* Aurelia Atelier Centered Serif Heading + Muted Subtitle */}
        <div className="text-center mb-10 sm:mb-12 rv">
          <span className="cap text-[#b08d4f] block mb-2">In MC</span>
          <h2 className="font-serif text-[clamp(28px,4vw,44px)] font-normal tracking-[0.02em] text-[#1a1816]">
            In the House
          </h2>
          <p className="max-w-[46ch] mx-auto mt-3 text-[#6f6a63] text-sm sm:text-[15px] font-light">
            Where our designs meet iconic moments.
          </p>
        </div>

        {/* Cinematic 3-Up / Center-Emphasized Portrait Carousel */}
        <div
          className="relative w-full h-[460px] sm:h-[530px] md:h-[590px] flex items-center justify-center"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative w-full h-full flex items-center justify-center">
            {items.map((item, idx) => {
              const diff = getDiff(idx);
              const isCenter = diff === 0;
              const isVisible = Math.abs(diff) <= 2;

              if (!isVisible) return null;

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
                translateXPercent = 106;
                scale = 0.88;
                zIndex = 20;
                opacity = 0.85;
              } else if (diff === -1) {
                translateXPercent = -106;
                scale = 0.88;
                zIndex = 20;
                opacity = 0.85;
              } else if (diff === 2) {
                translateXPercent = 210;
                scale = 0.76;
                zIndex = 10;
                opacity = 0.45;
              } else if (diff === -2) {
                translateXPercent = -210;
                scale = 0.76;
                zIndex = 10;
                opacity = 0.45;
              }

              return (
                <div
                  key={item.id || idx}
                  onClick={() => !isCenter && setCurrentIndex(idx)}
                  className={`absolute top-0 left-1/2 transition-all duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] flex flex-col items-center ${
                    isCenter ? 'cursor-default' : 'cursor-pointer hover:opacity-100'
                  }`}
                  style={{
                    transform: `translate(calc(-50% + ${translateXPercent}%), 0px) scale(${scale})`,
                    zIndex,
                    opacity,
                  }}
                >
                  {/* 3:4 Portrait Card matching .rail .ph { border-radius: 14px } */}
                  <div
                    className={`relative w-[240px] sm:w-[290px] md:w-[350px] h-[360px] sm:h-[435px] md:h-[500px] rounded-[14px] overflow-hidden bg-[#f1ece4] border border-[#ddd5c9]/80 transition-shadow duration-500 ${
                      isCenter ? 'shadow-rose' : ''
                    }`}
                  >
                    <Image
                      src={item.imageUrl || item.image}
                      alt={item.celebrity}
                      fill
                      sizes="(max-width: 640px) 240px, (max-width: 768px) 290px, 350px"
                      priority={isCenter}
                      className="object-cover object-top transition-transform duration-700"
                    />
                  </div>

                  {/* Minimal Uppercase .cap Celebrity Label */}
                  <div className="w-[240px] sm:w-[290px] md:w-[350px] text-center pt-3.5">
                    <h3 className="cap text-[#1a1816] truncate px-2">
                      {item.celebrity}
                    </h3>
                    {item.caption && (
                      <p className="font-serif italic text-xs text-[#6f6a63] font-normal mt-1 truncate px-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Aurelia Circular Hairline Carousel Controls (.ctl) */}
        <div className="flex items-center justify-center gap-3 mt-5">
          <button
            type="button"
            onClick={handlePrev}
            className="w-11 h-11 rounded-full border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] hover:border-[var(--btn)] text-xl font-light transition-colors grid place-items-center"
            aria-label="Previous slide"
          >
            ‹
          </button>

          <div className="flex items-center gap-1.5 px-2">
            {items.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-[2px] transition-all duration-300 ${
                  currentIndex === idx
                    ? 'w-6 bg-[var(--ink)]'
                    : 'w-2 bg-[var(--line)] hover:bg-[#b08d4f]'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="w-11 h-11 rounded-full border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] hover:border-[var(--btn)] text-xl font-light transition-colors grid place-items-center"
            aria-label="Next slide"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
