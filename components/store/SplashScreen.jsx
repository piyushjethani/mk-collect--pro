'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SplashScreen() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hasSeenSplash = sessionStorage.getItem('muskan_splash_shown');
    if (!hasSeenSplash) {
      setShow(true);
      const timer = setTimeout(() => {
        handleDismiss();
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    sessionStorage.setItem('muskan_splash_shown', 'true');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#fbf9f6] px-6"
        >
          <div className="w-full max-w-sm flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
              className="w-full py-14 px-8 border border-[#ddd5c9] bg-[#f1ece4]/40 flex flex-col items-center relative"
            >
              {/* Hairline Gold Divider */}
              <div className="w-10 h-[1px] bg-[#b08d4f] mb-8" />

              {/* Editorial Monogram Wordmark */}
              <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[0.35em] text-[#1a1816] uppercase leading-none">
                MUSKAN
              </h2>
              <span className="font-sans text-[10px] tracking-[0.42em] text-[#6f6a63] uppercase mt-2">
                COLLECTION · EST. 2015
              </span>

              {/* Tagline */}
              <p className="font-serif italic text-[#6f6a63] text-base sm:text-lg mt-8 mb-8">
                &ldquo;Elegance in Every Thread&rdquo;
              </p>

              {/* Minimal Gold Hairline Progress */}
              <div className="w-24 h-[1px] bg-[#ddd5c9] overflow-hidden relative">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-1/2 h-full bg-[#b08d4f]"
                />
              </div>
            </motion.div>

            <button
              onClick={handleDismiss}
              className="mt-6 cap text-[10px] text-[#6f6a63] hover:text-[#1a1816] border-b border-transparent hover:border-[#1a1816] pb-0.5 transition-colors"
            >
              Enter Atelier
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
