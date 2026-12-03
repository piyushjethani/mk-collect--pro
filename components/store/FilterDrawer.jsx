'use client';

import { X, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import FilterSidebar from './FilterSidebar';

export default function FilterDrawer({ isOpen, onClose, facets, totalProducts }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/45 transition-opacity"
        />

        <motion.div
          initial={{ y: 36, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 36, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
          className="relative w-full md:max-w-xl max-h-[90vh] md:max-h-[85vh] bg-[var(--surface)] border border-[var(--line)] shadow-2xl flex flex-col z-10 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line)] bg-[var(--bg2)]">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="w-4 h-4 text-[var(--text-secondary)] stroke-[1.5]" />
              <div>
                <h3 className="font-serif text-xl font-normal text-[var(--text-primary)]">
                  Filters
                </h3>
                <p className="cap text-xs text-[var(--text-muted)]">
                  Select categories, price range &amp; attributes
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              aria-label="Close filters"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="px-6 py-5 overflow-y-auto flex-1">
            <FilterSidebar facets={facets} />
          </div>

          {/* Footer Action */}
          <div className="px-6 py-4 border-t border-[var(--line)] bg-[var(--surface)]">
            <button onClick={onClose} className="atelier-btn w-full">
              {totalProducts !== undefined
                ? `Show ${totalProducts} Pieces`
                : 'Apply Filters'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
