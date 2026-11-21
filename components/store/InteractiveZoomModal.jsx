'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export default function InteractiveZoomModal({
  isOpen,
  onClose,
  images = [],
  activeImageIndex = 0,
  setActiveImageIndex,
  productName = '',
  colorName = '',
}) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  // Reset zoom and pan when modal opens or active image changes
  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, activeImageIndex]);

  // Zoom In handler (step by 0.5x, max 4x)
  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(4, Math.round((prev + 0.5) * 10) / 10));
  }, []);

  // Zoom Out handler (step by 0.5x, min 1x)
  const handleZoomOut = useCallback(() => {
    setScale((prev) => {
      const next = Math.max(1, Math.round((prev - 0.5) * 10) / 10);
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  }, []);

  // Reset Zoom
  const handleReset = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  // Double click to toggle zoom (1x -> 2.5x -> 1x)
  const handleDoubleClick = () => {
    if (scale > 1) {
      handleReset();
    } else {
      setScale(2.5);
    }
  };

  // Mouse Wheel Zoom
  const handleWheel = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      handleZoomIn();
    } else if (e.deltaY > 0) {
      handleZoomOut();
    }
  };

  // Drag to Pan Handlers
  const handleMouseDown = (e) => {
    if (scale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || scale <= 1) return;
    const maxOffset = (scale - 1) * 350;
    const newX = Math.max(-maxOffset, Math.min(maxOffset, e.clientX - dragStart.x));
    const newY = Math.max(-maxOffset, Math.min(maxOffset, e.clientY - dragStart.y));
    setPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Drag to Pan Handlers (Mobile)
  const handleTouchStart = (e) => {
    if (scale <= 1 || e.touches.length !== 1) return;
    setIsDragging(true);
    setDragStart({
      x: e.touches[0].clientX - position.x,
      y: e.touches[0].clientY - position.y,
    });
  };

  const handleTouchMove = (e) => {
    if (!isDragging || scale <= 1 || e.touches.length !== 1) return;
    const maxOffset = (scale - 1) * 300;
    const newX = Math.max(-maxOffset, Math.min(maxOffset, e.touches[0].clientX - dragStart.x));
    const newY = Math.max(-maxOffset, Math.min(maxOffset, e.touches[0].clientY - dragStart.y));
    setPosition({ x: newX, y: newY });
  };

  // Next / Prev navigation
  const handlePrev = useCallback(() => {
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  }, [images.length, setActiveImageIndex]);

  const handleNext = useCallback(() => {
    setActiveImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  }, [images.length, setActiveImageIndex]);

  // Keyboard Navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === '+' || e.key === '=') handleZoomIn();
      else if (e.key === '-' || e.key === '_') handleZoomOut();
      else if (e.key === '0') handleReset();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, handlePrev, handleNext, handleZoomIn, handleZoomOut, handleReset]);

  if (!isOpen || images.length === 0) return null;

  const currentImage = images[activeImageIndex] || images[0];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-stone-950/95 backdrop-blur-md text-white select-none transition-opacity duration-200">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-black/40 z-20">
        <div className="flex items-center gap-3 truncate pr-4">
          <div className="truncate">
            <h3 className="font-serif text-sm sm:text-base font-bold text-champagne truncate">
              {productName}
            </h3>
            <p className="text-[11px] text-stone-400">
              {colorName ? `Color: ${colorName} · ` : ''}View {activeImageIndex + 1} of {images.length}
            </p>
          </div>
        </div>

        {/* Zoom Action Buttons (Amazon Style) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Zoom Out Button */}
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={scale <= 1}
            className="p-2 sm:px-3 sm:py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center gap-1 transition-colors"
            title="Zoom Out (-)"
          >
            <ZoomOut className="w-4 h-4" />
            <span className="hidden sm:inline">Out</span>
          </button>

          {/* Zoom Level Indicator Badge */}
          <span className="px-2.5 py-1 rounded bg-black/60 text-xs font-mono font-bold text-champagne border border-champagne/30 min-w-[50px] text-center">
            {Math.round(scale * 100)}%
          </span>

          {/* Zoom In Button */}
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={scale >= 4}
            className="p-2 sm:px-3 sm:py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center gap-1 transition-colors"
            title="Zoom In (+)"
          >
            <ZoomIn className="w-4 h-4" />
            <span className="hidden sm:inline">In</span>
          </button>

          {/* Reset / Fit Button */}
          {scale > 1 && (
            <button
              type="button"
              onClick={handleReset}
              className="p-2 sm:px-2.5 sm:py-1.5 rounded-lg bg-burgundy/80 hover:bg-burgundy text-white text-xs font-semibold flex items-center gap-1 transition-colors"
              title="Reset Zoom (0)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
          )}

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="ml-2 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Close viewer (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Interactive Zoom Canvas */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        className={`relative flex-1 overflow-hidden flex items-center justify-center ${
          scale > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
        }`}
      >
        <div
          className="relative w-full h-full max-w-4xl max-h-[78vh] flex items-center justify-center transition-transform duration-100 ease-out"
          style={{
            transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
          }}
        >
          <Image
            src={currentImage.url}
            alt={currentImage.altText || productName}
            fill
            sizes="100vw"
            className="object-contain pointer-events-none select-none drop-shadow-2xl"
            priority
          />
        </div>

        {/* Floating Prev / Next Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center transition-all hover:scale-110 shadow-lg z-20"
              title="Previous Image (Left Arrow)"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center transition-all hover:scale-110 shadow-lg z-20"
              title="Next Image (Right Arrow)"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Zoom Usage Hint Floating Pill */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/10 text-[11px] text-stone-300 pointer-events-none flex items-center gap-1.5 opacity-80">
          <Sparkles className="w-3 h-3 text-champagne" />
          <span>Scroll wheel or pinch to zoom · Drag to pan · Double-click to toggle zoom</span>
        </div>
      </div>

      {/* Bottom Thumbnails Strip */}
      <div className="px-4 py-3 bg-black/60 border-t border-white/10 flex items-center justify-center gap-2 overflow-x-auto z-20">
        {images.map((img, idx) => (
          <button
            type="button"
            key={img.id || idx}
            onClick={() => setActiveImageIndex(idx)}
            className={`relative w-12 h-16 sm:w-14 sm:h-18 rounded-md overflow-hidden border-2 shrink-0 transition-all ${
              activeImageIndex === idx
                ? 'border-champagne ring-2 ring-champagne/40 scale-105'
                : 'border-white/20 opacity-60 hover:opacity-100 hover:border-white/50'
            }`}
          >
            <Image
              src={img.url}
              alt={`Thumbnail ${idx + 1}`}
              fill
              className="object-cover object-top"
              sizes="60px"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
