'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

export default function SplashScreen() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Check if splash has already been shown in this browser session
    const hasSeenSplash = sessionStorage.getItem('muskan_splash_shown');
    if (!hasSeenSplash) {
      setShow(true);
      const timer = setTimeout(() => {
        handleDismiss();
      }, 2400);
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
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-blush px-4"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, #FFF5F7 0%, #FCE8EF 100%)`,
          }}
        >
          {/* Subtle Arch Ornament */}
          <div className="relative w-full max-w-sm p-8 flex flex-col items-center text-center">
            {/* Arch Border Card */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="w-full py-12 px-6 rounded-t-full border border-champagne/40 bg-white/70 backdrop-blur-md shadow-rose flex flex-col items-center relative overflow-hidden"
            >
              {/* Floral top accent */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-16 h-1 bg-champagne/40 rounded-full" />

              {/* Monogram Logo */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.7 }}
                className="relative w-44 h-24 mb-6"
              >
                <Image
                  src="/logo/logo.png"
                  alt="Muskan Collection"
                  fill
                  className="object-contain"
                  priority
                />
              </motion.div>

              {/* Tagline */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="font-serif italic text-deep-rose text-base sm:text-lg tracking-wide mb-8"
              >
                &ldquo;Elegance in Every Thread&rdquo;
              </motion.p>

              {/* Soft Loading Ring */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="w-8 h-8 rounded-full border-2 border-rose-gold/30 border-t-burgundy animate-spin" />
                <span className="text-[11px] uppercase tracking-widest text-deep-rose/80 font-medium">
                  Loading...
                </span>
              </motion.div>
            </motion.div>

            {/* Skip Button */}
            <button
              onClick={handleDismiss}
              className="mt-6 text-xs text-deep-rose/60 hover:text-burgundy tracking-wider transition-colors uppercase font-medium py-1 px-4 rounded-full border border-deep-rose/20 hover:border-burgundy"
            >
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
