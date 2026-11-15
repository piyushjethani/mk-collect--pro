'use client';

import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function VideoModal({ isOpen, onClose, video }) {
  if (!isOpen || !video) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-ink/80 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-3xl bg-ink rounded-2xl overflow-hidden shadow-2xl z-10 border border-champagne/30"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-burgundy text-white transition-colors"
            aria-label="Close video player"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Video Player */}
          <div className="relative aspect-video w-full bg-black">
            <video
              src={video.videoUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain"
            />
          </div>

          {/* Video Metadata */}
          <div className="p-4 sm:p-6 bg-gradient-to-t from-ink via-ink/90 to-transparent text-white">
            <h3 className="font-serif text-lg sm:text-xl font-bold text-champagne mb-1">
              {video.title}
            </h3>
            {video.description && (
              <p className="text-xs sm:text-sm text-white/80 font-light">
                {video.description}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
