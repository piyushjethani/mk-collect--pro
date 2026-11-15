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
              <h3 className="font-serif text-xl font-bold text-burgundy">Size Guide</h3>
              <p className="text-xs text-deep-rose/80">Standard Indian couture body measurements</p>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-deep-rose hover:bg-rose-light"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Measurement Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-blush text-burgundy font-bold border-b border-rose-light">
                  <th className="py-2.5 px-3">Size</th>
                  <th className="py-2.5 px-3">Bust</th>
                  <th className="py-2.5 px-3">Waist</th>
                  <th className="py-2.5 px-3">Hip</th>
                  <th className="py-2.5 px-3">Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-light/50">
                {sizeChart.map((row) => (
                  <tr key={row.size} className="hover:bg-offwhite transition-colors">
                    <td className="py-2.5 px-3 font-bold text-burgundy">{row.size}</td>
                    <td className="py-2.5 px-3 text-ink/80">{row.bust}</td>
                    <td className="py-2.5 px-3 text-ink/80">{row.waist}</td>
                    <td className="py-2.5 px-3 text-ink/80">{row.hip}</td>
                    <td className="py-2.5 px-3 text-ink/80">{row.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 p-3 rounded-xl bg-blush/40 border border-rose-light/60 text-xs text-ink/80 space-y-1">
            <p className="font-semibold text-burgundy">Need Custom Stitching?</p>
            <p className="text-[11px] leading-relaxed">
              We offer bespoke made-to-measure tailoring for bridal and couture outfits. Reach out
              via WhatsApp with your order number.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
