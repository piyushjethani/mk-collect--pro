'use client';

import { ShieldCheck, Truck, RotateCcw } from 'lucide-react';

const BADGES = [
  { icon: ShieldCheck, label: '100% Authentic' },
  { icon: Truck, label: 'Pan India Insured' },
  { icon: RotateCcw, label: 'Easy Exchange' },
];

export default function ProductTrustBadges() {
  return (
    <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-[var(--border)]">
      {BADGES.map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex flex-col items-center justify-center text-center gap-2"
        >
          <Icon className="w-5 h-5 text-[var(--gold-text)] stroke-[1.6]" />
          <span className="text-[13px] font-medium text-[var(--text-secondary)] leading-tight">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
