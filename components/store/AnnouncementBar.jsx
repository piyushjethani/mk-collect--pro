'use client';

export default function AnnouncementBar({ text = 'Free Shipping on Orders Above ₹25,000 | Festival Collection Now Live!' }) {
  if (!text) return null;

  return (
    <div className="bg-[var(--ann-bg)] text-[var(--ann-ink)] border-b border-[var(--line)]/30 text-center py-[9px] px-4 cap transition-colors duration-300">
      <div className="max-w-7xl mx-auto truncate">
        {text}
      </div>
    </div>
  );
}
