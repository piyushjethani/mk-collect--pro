'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Youtube,
  Navigation,
  MessageCircle,
} from 'lucide-react';
import { toast } from 'sonner';

export default function Footer({ settings }) {
  const currentYear = new Date().getFullYear();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const shopName = settings?.shopName || 'Muskan Collection';
  const founderName = settings?.founderName || 'Piyush Jethani';
  const tagline = settings?.tagline || 'Elegance in Every Thread';
  const phone = settings?.phone || '+91 98293 56967';
  const whatsappClean = (settings?.whatsappNumber || '919829356967').replace(/\D/g, '');
  const whatsappHref = whatsappClean.startsWith('91') ? whatsappClean : `91${whatsappClean}`;
  const email = settings?.email || 'contact@muskancollection.com';
  const address =
    settings?.address ||
    'Shop No. 12-14, Heritage Couture Plaza, Fashion Street, Fort, Mumbai, Maharashtra 400001';
  const mapsEmbed = settings?.googleMapsEmbedUrl;
  const mapsDirections =
    settings?.googleMapsDirectionsUrl || 'https://maps.google.com/?q=Fashion+Street+Fort+Mumbai';

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    toast.success('Thank you for joining the Muskan Collection list.');
    setNewsletterEmail('');
  };

  return (
    <>
      <footer className="bg-[#111111] text-[#F8F7F5] pt-16 pb-24 lg:pb-10 px-4 sm:px-8 lg:px-14 border-t border-[#26231F]">
        <div className="max-w-7xl mx-auto">
          {/* Editorial 4-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr_1.2fr] gap-10 lg:gap-8">
            {/* Column 1: Join the List + Brand Note */}
            <div className="space-y-4">
              <div>
                <h4 className="cap font-medium text-[#B89B65] mb-3">Join the list</h4>
                <p className="text-sm text-[#B4AEA6] font-light max-w-[36ch]">
                  Exclusive updates, seasonal couture previews, and early access to bridal trunk shows.
                </p>
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex border-b border-[#FFFFFF]/35 focus-within:border-[#B89B65] mt-4 max-w-[340px] transition-colors"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Your email"
                    aria-label="Email address"
                    className="flex-1 bg-transparent border-0 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#8E877E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cap text-[#FFFFFF] hover:text-[#B89B65] pl-3 transition-colors"
                  >
                    Sign up
                  </button>
                </form>
              </div>

              <div className="pt-4 space-y-1.5">
                <p className="font-serif italic text-base text-[#FFFFFF]">
                  &ldquo;{tagline}&rdquo;
                </p>
                <p className="text-xs text-[#A39D94] font-light">
                  {shopName} · Handcrafted Indian Ethnic &amp; Bridal Couture Since 2015 · Founder:{' '}
                  <span className="text-[#F8F7F5] font-normal">{founderName}</span>
                </p>
              </div>

              {/* Social Icons */}
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={settings?.instagramUrl || 'https://instagram.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-[#2F2B26] hover:border-[#B89B65] hover:bg-[#B89B65] hover:text-[#111111] flex items-center justify-center text-[#F8F7F5] transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-3.5 h-3.5 stroke-[1.5]" />
                </a>
                <a
                  href={settings?.facebookUrl || 'https://facebook.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-[#2F2B26] hover:border-[#B89B65] hover:bg-[#B89B65] hover:text-[#111111] flex items-center justify-center text-[#F8F7F5] transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-3.5 h-3.5 stroke-[1.5]" />
                </a>
                <a
                  href={settings?.youtubeUrl || 'https://youtube.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-[#2F2B26] hover:border-[#B89B65] hover:bg-[#B89B65] hover:text-[#111111] flex items-center justify-center text-[#F8F7F5] transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube className="w-3.5 h-3.5 stroke-[1.5]" />
                </a>
              </div>
            </div>

            {/* Column 2: The House (Quick Links) */}
            <div>
              <h4 className="cap font-medium text-[#B89B65] mb-3">The house</h4>
              <ul className="space-y-1 text-sm text-[#A39D94]">
                <li>
                  <Link href="/" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/new-arrivals" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link href="/collections" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    All Collections
                  </Link>
                </li>
                <li>
                  <Link href="/category/bridal" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Bridal Heritage
                  </Link>
                </li>
                <li>
                  <Link href="/sale" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Festive Sale
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Need Help */}
            <div>
              <h4 className="cap font-medium text-[#B89B65] mb-3">Need help</h4>
              <ul className="space-y-1 text-sm text-[#A39D94]">
                <li>
                  <Link href="/track-order" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Admin Portal
                  </Link>
                </li>
                <li>
                  <Link href="/shipping-policy" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link href="/return-policy" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Returns &amp; Exchange
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="/privacy-policy" className="block py-1 hover:text-[#FFFFFF] transition-colors">
                    Privacy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Visit Our Boutique */}
            <div>
              <h4 className="cap font-medium text-[#B89B65] mb-3">Visit a store</h4>
              <div className="space-y-2.5 text-xs text-[#A39D94]">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#B89B65] shrink-0 mt-0.5 stroke-[1.5]" />
                  <span>{address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#B89B65] shrink-0 stroke-[1.5]" />
                  <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-[#FFFFFF] transition-colors">
                    {phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#B89B65] shrink-0 stroke-[1.5]" />
                  <a href={`mailto:${email}`} className="hover:text-[#FFFFFF] transition-colors">
                    {email}
                  </a>
                </div>

                {/* Google Map Thumbnail */}
                <div className="relative mt-2 rounded-[8px] overflow-hidden border border-[#2F2B26] h-24 bg-[#191816]">
                  {mapsEmbed ? (
                    <iframe
                      src={mapsEmbed}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      title="Boutique Location"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#191816] text-center p-2">
                      <MapPin className="w-5 h-5 text-[#B89B65] mb-1 stroke-[1.5]" />
                      <span className="cap text-[9px] text-[#F8F7F5]">Fort, Mumbai</span>
                    </div>
                  )}
                </div>

                <a
                  href={mapsDirections}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#F8F7F5] hover:text-[#B89B65] atelier-link pt-1 transition-colors"
                >
                  <Navigation className="w-3 h-3" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>
          </div>

          {/* Copyright Row */}
          <div className="mt-12 pt-6 border-t border-[#26231F] flex flex-col sm:flex-row items-center justify-between text-xs text-[#8E877E] gap-3">
            <p>© {currentYear} {shopName}. All rights reserved.</p>
            <p>Handcrafted with devotion for authentic Indian heritage.</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Concierge Button */}
      <a
        href={`https://wa.me/${whatsappHref}?text=Hello%20Muskan%20Collection,%20I%20would%20like%20assistance%20with%20an%20outfit.`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed right-4 sm:right-5 bottom-20 lg:bottom-5 w-[52px] h-[52px] rounded-full bg-[#25a35a] hover:bg-[#1e8a4b] text-white grid place-items-center z-40 shadow-[0_6px_18px_rgba(0,0,0,0.22)] transition-transform duration-200 hover:scale-105"
      >
        <MessageCircle className="w-6 h-6 stroke-[1.8]" />
      </a>
    </>
  );
}
