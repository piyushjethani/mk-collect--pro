'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HeroSlider({ banners = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  // Fallback banner if DB returns empty
  const activeBanners = banners.length > 0 ? banners : [
    {
      id: 'default-1',
      title: 'The Royal Couture Edit 2026',
      subtitle: 'Discover Timeless Ethnic Elegance Handcrafted in Pure Silk & Zari',
      ctaText: 'Explore Collection →',
      ctaUrl: '/collections',
      imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1920&q=85',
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
      handleNext();
    }, 5500);

    return () => clearInterval(timerRef.current);
  }, [activeBanners.length, isPaused, currentIndex]);

  const current = activeBanners[currentIndex];

  return (
    <section
      className="relative w-full h-[450px] sm:h-[540px] md:h-[620px] lg:h-[700px] overflow-hidden bg-ink"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          {/* Background Image / Video */}
          {current.type === 'VIDEO' && current.videoUrl ? (
            <video
              src={current.videoUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover brightness-[0.78]"
            />
          ) : current.imageUrl ? (
            <Image
              src={current.imageUrl}
              alt={current.title}
              fill
              unoptimized={current.imageUrl.startsWith('/uploads')}
              className="object-cover object-top brightness-[0.78]"
              priority={currentIndex === 0}
              sizes="100vw"
            />
          ) : (
            <div className="w-full h-full bg-stone-900" />
          )}

          {/* Luxury Rose-Gold Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-burgundy/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/20" />

          {/* Hero Content */}
          <div className="relative h-full max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 flex flex-col justify-center items-start text-white max-w-2xl">
            {/* Top Tag */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="flex items-center gap-2 mb-3"
            >
              <div className="w-8 h-[1px] bg-champagne" />
              <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-champagne font-semibold">
                Muskan Couture
              </span>
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ y: 25, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.7 }}
              className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-4 leading-[1.15]"
            >
              {current.title}
            </motion.h1>

            {/* Subtitle */}
            {current.subtitle && (
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="text-sm sm:text-lg text-white/90 font-light mb-8 max-w-xl leading-relaxed"
              >
                {current.subtitle}
              </motion.p>
            )}

            {/* CTA Button */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.6 }}
            >
              <Link
                href={current.ctaUrl || '/collections'}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs sm:text-sm font-semibold tracking-wider transition-all duration-300 shadow-lg shadow-burgundy/40 hover:scale-105"
              >
                <span>{current.ctaText || 'Explore Collection →'}</span>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows */}
      {activeBanners.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/30 hover:bg-burgundy text-white backdrop-blur-sm transition-all duration-200"
            aria-label="Previous banner"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/30 hover:bg-burgundy text-white backdrop-blur-sm transition-all duration-200"
            aria-label="Next banner"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Pagination Dots */}
      {activeBanners.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {activeBanners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex ? 'w-8 bg-champagne' : 'w-2 bg-white/50 hover:bg-white'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
