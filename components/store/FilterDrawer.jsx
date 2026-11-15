'use client';

import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import FilterSidebar from './FilterSidebar';

export default function FilterDrawer({ isOpen, onClose, facets }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex lg:hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-ink/60 backdrop-blur-sm"
        />

        {/* Bottom Drawer */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative mt-auto w-full max-h-[85vh] bg-white rounded-t-3xl shadow-2xl flex flex-col z-10 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-rose-light bg-blush/20">
            <h3 className="font-serif text-lg font-bold text-burgundy">Filter Products</h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-rose-light text-deep-rose"
              aria-label="Close filters"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filter Body */}
          <div className="p-5 overflow-y-auto flex-1">
            <FilterSidebar facets={facets} onApplyMobile={onClose} />
          </div>

          {/* Footer Action */}
          <div className="p-4 border-t border-rose-light bg-white">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-full bg-burgundy hover:bg-deep-rose text-white text-sm font-semibold tracking-wider transition-colors shadow-sm"
            >
              Apply Filters
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
