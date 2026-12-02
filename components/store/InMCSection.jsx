'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Pause, Play } from 'lucide-react';

const MC_SLIDE_INTERVAL_MS = 2500;
const VISIBLE_OFFSETS = [-3, -2, -1, 0, 1, 2, 3];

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
  const count = items.length;
  const [step, setStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);

  const currentIndex = ((step % count) + count) % count;
  const effectivePaused = isPaused || isTouching || isTabHidden || count <= 1;

  const handleNext = useCallback(() => {
    setStep((prev) => prev + 1);
  }, []);

  const handlePrev = useCallback(() => {
    setStep((prev) => prev - 1);
  }, []);

  const handleGoToIndex = useCallback(
    (targetIdx) => {
      let diff = (targetIdx - currentIndex + count) % count;
      if (diff > count / 2) diff -= count;
      if (diff !== 0) {
        setStep((prev) => prev + diff);
      }
    },
    [currentIndex, count]
  );

  useEffect(() => {
    const handleVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Auto-slide every 2.5 seconds with continuous smooth gliding like editorial lookbook
  useEffect(() => {
    if (effectivePaused) return;

    const timer = setInterval(() => {
      handleNext();
    }, MC_SLIDE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [effectivePaused, handleNext, step]);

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
      if (distance > 45) {
        handleNext();
      } else if (distance < -45) {
        handlePrev();
      }
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  return (
    <section
      id="house"
      aria-label="In MC - Seen on Icons"
      className="w-full py-[clamp(56px,8vw,110px)] px-4 sm:px-8 lg:px-14 bg-[var(--bg)] relative overflow-hidden select-none transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto">
        {/* Aurelia Atelier Centered Serif Heading + Muted Subtitle */}
        <div className="text-center mb-10 sm:mb-12 rv">
          <span className="cap text-[var(--gold)] block mb-2">In MC</span>
          <h2 className="font-serif text-[clamp(28px,4vw,44px)] font-normal tracking-[0.02em] text-[var(--ink)]">
            In the House
          </h2>
          <p className="max-w-[46ch] mx-auto mt-3 text-[var(--mute)] text-sm sm:text-[15px] font-light">
            Where our designs meet iconic moments.
          </p>
        </div>

        {/* Cinematic Continuous 3-Up / Center-Emphasized Portrait Carousel */}
        <div
          className="relative w-full h-[460px] sm:h-[530px] md:h-[590px] flex items-center justify-center"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative w-full h-full flex items-center justify-center">
            {VISIBLE_OFFSETS.map((diff) => {
              if (count === 1 && diff !== 0) return null;
              if (count < 3 && Math.abs(diff) > 1) return null;

              const vIdx = step + diff;
              const itemIdx = ((vIdx % count) + count) % count;
              const item = items[itemIdx];
              const isCenter = diff === 0;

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
                opacity = 0.88;
              } else if (diff === -1) {
                translateXPercent = -106;
                scale = 0.88;
                zIndex = 20;
                opacity = 0.88;
              } else if (diff === 2) {
                translateXPercent = 210;
                scale = 0.76;
                zIndex = 10;
                opacity = 0.48;
              } else if (diff === -2) {
                translateXPercent = -210;
                scale = 0.76;
                zIndex = 10;
                opacity = 0.48;
              } else if (diff === 3) {
                translateXPercent = 314;
                scale = 0.65;
                zIndex = 0;
                opacity = 0;
              } else if (diff === -3) {
                translateXPercent = -314;
                scale = 0.65;
                zIndex = 0;
                opacity = 0;
              }

              return (
                <div
                  key={vIdx}
                  onClick={() => {
                    if (diff !== 0 && Math.abs(diff) <= 2) {
                      setStep((prev) => prev + diff);
                    }
                  }}
                  className={`absolute top-0 left-1/2 transition-all duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] flex flex-col items-center ${
                    isCenter
                      ? 'cursor-default'
                      : Math.abs(diff) <= 2
                        ? 'cursor-pointer hover:opacity-100'
                        : 'pointer-events-none'
                  }`}
                  style={{
                    transform: `translate(calc(-50% + ${translateXPercent}%), 0px) scale(${scale})`,
                    zIndex,
                    opacity,
                  }}
                >
                  {/* 3:4 Portrait Card matching .rail .ph { border-radius: 14px } */}
                  <div
                    className={`relative w-[240px] sm:w-[290px] md:w-[350px] h-[360px] sm:h-[435px] md:h-[500px] rounded-[14px] overflow-hidden bg-[var(--bg2)] border border-[var(--line)] transition-shadow duration-500 ${
                      isCenter ? 'shadow-rose' : ''
                    }`}
                  >
                    <Image
                      src={item.imageUrl || item.image}
                      alt={item.celebrity}
                      fill
                      unoptimized={(item.imageUrl || item.image || '').startsWith('/uploads')}
                      sizes="(max-width: 640px) 240px, (max-width: 768px) 290px, 350px"
                      priority={isCenter}
                      className="object-cover object-top transition-transform duration-700"
                    />
                  </div>

                  {/* Minimal Uppercase .cap Celebrity Label */}
                  <div className="w-[240px] sm:w-[290px] md:w-[350px] text-center pt-3.5">
                    <h3 className="cap text-[var(--ink)] truncate px-2">
                      {item.celebrity}
                    </h3>
                    {item.caption && (
                      <p className="font-serif italic text-xs text-[var(--mute)] font-normal mt-1 truncate px-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Aurelia Circular Hairline Carousel Controls & Animated Timer Progress (.ctl) */}
        {count > 1 && (
          <div className="flex items-center justify-center gap-3 mt-5">
            <button
              type="button"
              onClick={handlePrev}
              className="w-11 h-11 rounded-full border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] hover:border-[var(--btn)] text-xl font-light transition-colors grid place-items-center"
              aria-label="Previous slide"
            >
              ‹
            </button>

            <div className="flex items-center gap-2 px-2">
              {items.map((_, idx) => {
                const isCurrent = currentIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleGoToIndex(idx)}
                    className="py-2 px-0"
                    aria-label={`Go to slide ${idx + 1}`}
                  >
                    {isCurrent ? (
                      <span className="block w-10 h-[2.5px] bg-[var(--line)] overflow-hidden relative rounded-full">
                        <span
                          key={`${step}-${isPaused}`}
                          className="absolute inset-0 bg-[var(--ink)] origin-left"
                          style={{
                            animation: `mc-timer-progress ${MC_SLIDE_INTERVAL_MS}ms linear forwards`,
                            animationPlayState: effectivePaused ? 'paused' : 'running',
                          }}
                        />
                      </span>
                    ) : (
                      <span className="block w-2.5 h-[2px] bg-[var(--line)] hover:bg-[var(--gold)] transition-colors duration-300 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-11 h-11 rounded-full border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] hover:border-[var(--btn)] text-xl font-light transition-colors grid place-items-center"
              aria-label="Next slide"
            >
              ›
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="w-9 h-9 rounded-full border border-[var(--line)] text-[var(--mute)] hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors grid place-items-center"
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              title={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
