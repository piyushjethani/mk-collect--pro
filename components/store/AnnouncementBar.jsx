'use client';

import { Sparkles } from 'lucide-react';

export default function AnnouncementBar({ text = 'Free Shipping on Orders Above ₹25,000 | Festival Collection Now Live!' }) {
  if (!text) return null;

  return (
    <div className="bg-burgundy text-white py-2 px-4 text-xs sm:text-sm font-medium tracking-wide">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
        <Sparkles className="w-3.5 h-3.5 text-champagne shrink-0 fill-champagne/30" />
        <span className="truncate">{text}</span>
        <Sparkles className="w-3.5 h-3.5 text-champagne shrink-0 fill-champagne/30 hidden sm:inline" />
      </div>
    </div>
  );
}
