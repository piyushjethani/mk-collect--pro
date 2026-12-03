'use client';

import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SizeGuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const sizeChart = [
    { size: 'XS', bust: '32"', waist: '26"', hip: '36"', length: '46"' },
    { size: 'S', bust: '34"', waist: '28"', hip: '38"', length: '46"' },
    { size: 'M', bust: '36"', waist: '30"', hip: '40"', length: '47"' },
    { size: 'L', bust: '38"', waist: '32"', hip: '42"', length: '47"' },
    { size: 'XL', bust: '40"', waist: '34"', hip: '44"', length: '48"' },
    { size: 'XXL', bust: '42"', waist: '36"', hip: '46"', length: '48"' },
    { size: 'Free Size', bust: '32" - 42"', waist: 'Free', hip: 'Free', length: '47"' },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-ink/70 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl z-10 p-6 border border-rose-light"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-rose-light mb-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-[var(--text-primary)]">Size Guide</h3>
              <p className="text-xs text-[var(--text-muted)]">Standard Indian couture body measurements</p>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Measurement Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--bg2)] text-[var(--text-primary)] font-bold border-b border-[var(--line)]">
                  <th className="py-2.5 px-3">Size</th>
                  <th className="py-2.5 px-3">Bust</th>
                  <th className="py-2.5 px-3">Waist</th>
                  <th className="py-2.5 px-3">Hip</th>
                  <th className="py-2.5 px-3">Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {sizeChart.map((row) => (
                  <tr key={row.size} className="hover:bg-[var(--surface-hover)] transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">{row.size}</td>
                    <td className="py-2.5 px-3 text-[var(--text-secondary)]">{row.bust}</td>
                    <td className="py-2.5 px-3 text-[var(--text-secondary)]">{row.waist}</td>
                    <td className="py-2.5 px-3 text-[var(--text-secondary)]">{row.hip}</td>
                    <td className="py-2.5 px-3 text-[var(--text-secondary)]">{row.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 p-3.5 rounded-xl bg-[var(--bg2)] border border-[var(--line)] text-xs text-[var(--text-secondary)] space-y-1">
            <p className="font-semibold text-[var(--text-primary)]">Need Custom Stitching?</p>
            <p className="text-xs leading-[1.6]">
              We offer bespoke made-to-measure tailoring for bridal and couture outfits. Reach out
              via WhatsApp with your order number.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
