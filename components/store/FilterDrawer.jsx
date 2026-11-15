'use client';

import { X, SlidersHorizontal, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import FilterSidebar from './FilterSidebar';

export default function FilterDrawer({ isOpen, onClose, facets, totalProducts }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-ink/60 backdrop-blur-sm transition-opacity"
        />

        {/* Pop-up Modal / Bottom Sheet */}
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.96 }}
          transition={{ type: 'spring', damping: 25, stiffness: 280 }}
          className="relative w-full md:max-w-xl max-h-[90vh] md:max-h-[85vh] bg-white rounded-t-3xl md:rounded-3xl shadow-2xl flex flex-col z-10 overflow-hidden border border-rose-light/80"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-rose-light/70 bg-blush/20">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-burgundy/10 flex items-center justify-center text-burgundy">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-burgundy tracking-tight">
                  Filters
                </h3>
                <p className="text-[11px] text-deep-rose/80 font-medium">
                  Select categories, price range & attributes
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-rose-light/80 text-deep-rose transition-colors"
              aria-label="Close filters"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Filter Body */}
          <div className="px-6 py-5 overflow-y-auto flex-1 custom-scrollbar">
            <FilterSidebar facets={facets} />
          </div>

          {/* Sticky Footer Action Bar */}
          <div className="px-6 py-4 border-t border-rose-light/70 bg-white flex items-center justify-between gap-3 shadow-lg">
            <button
              onClick={onClose}
              className="w-full py-3 px-6 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs sm:text-sm font-semibold tracking-wider transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <span>
                {totalProducts !== undefined
                  ? `Show ${totalProducts} Products`
                  : 'Apply Filters'}
              </span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
