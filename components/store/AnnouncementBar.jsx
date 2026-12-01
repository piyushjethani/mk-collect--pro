'use client';

export default function AnnouncementBar({ text = 'Free Shipping on Orders Above ₹25,000 | Festival Collection Now Live!' }) {
  if (!text) return null;

  return (
    <div className="bg-[#1a1816] text-[#fbf9f6] text-center py-[9px] px-4 cap">
      <div className="max-w-7xl mx-auto truncate">
        {text}
      </div>
    </div>
  );
}
