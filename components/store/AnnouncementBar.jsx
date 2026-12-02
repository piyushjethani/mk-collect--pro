'use client';

import Link from 'next/link';

export default function AnnouncementBar({
  text = 'Free Shipping on Orders Above ₹25,000 | Festival Collection Now Live!',
}) {
  if (!text) return null;

  return (
    <div className="bg-[#171717] text-[#FFFFFF] border-b border-[#2a2723] py-2 px-4 sm:px-8 lg:px-14 transition-colors duration-300">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 items-center gap-2 text-[10px] sm:text-[10.5px] tracking-[0.2em] uppercase font-normal">
        {/* Left: Existing Promotional Announcement */}
        <div className="text-center md:text-left text-[#FFFFFF]/90 truncate">
          {text}
        </div>

        {/* Center: Brand Identity Announcement */}
        <div className="hidden md:block text-center text-[#B69A69] tracking-[0.26em]">
          Muskan Collection · Since 2002
        </div>

        {/* Right: Existing Informational Links */}
        <div className="hidden md:flex items-center justify-end gap-5 text-[#FFFFFF]/80">
          <Link href="/about" className="hover:text-[#B69A69] transition-colors">
            About
          </Link>
          <span aria-hidden="true" className="text-[#B69A69]/50">·</span>
          <Link href="/contact" className="hover:text-[#B69A69] transition-colors">
            Contact
          </Link>
          <span aria-hidden="true" className="text-[#B69A69]/50">·</span>
          <Link href="/track-order" className="hover:text-[#B69A69] transition-colors">
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}
