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
      <footer className="bg-[#f1ece4] text-[#1a1816] pt-16 pb-24 lg:pb-10 px-4 sm:px-8 lg:px-14 border-t border-[#ddd5c9]">
        <div className="max-w-7xl mx-auto">
          {/* Aurelia 4-Column Grid: 2fr 1fr 1fr 1fr */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr_1.2fr] gap-10 lg:gap-8">
            {/* Column 1: Join the List + Brand Note */}
            <div className="space-y-4">
              <div>
                <h4 className="cap font-medium text-[#1a1816] mb-3">Join the list</h4>
                <p className="text-sm text-[#6f6a63] font-light max-w-[36ch]">
                  Exclusive updates, seasonal couture previews, and early access to bridal trunk shows.
                </p>
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex border-b border-[#1a1816] mt-4 max-w-[340px]"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Your email"
                    aria-label="Email address"
                    className="flex-1 bg-transparent border-0 py-2.5 text-sm text-[#1a1816] placeholder:text-[#6f6a63] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cap text-[#1a1816] hover:text-[#b08d4f] pl-3 transition-colors"
                  >
                    Sign up
                  </button>
                </form>
              </div>

              <div className="pt-4 space-y-1.5">
                <p className="font-serif italic text-base text-[#1a1816]">
                  &ldquo;{tagline}&rdquo;
                </p>
                <p className="text-xs text-[#6f6a63] font-light">
                  {shopName} · Handcrafted Indian Ethnic &amp; Bridal Couture Since 2015 · Founder:{' '}
                  <span className="text-[#1a1816] font-normal">{founderName}</span>
                </p>
              </div>

              {/* Social Icons */}
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={settings?.instagramUrl || 'https://instagram.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-[#ddd5c9] hover:border-[#1a1816] hover:bg-[#1a1816] hover:text-[#fbf9f6] flex items-center justify-center text-[#1a1816] transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-3.5 h-3.5 stroke-[1.5]" />
                </a>
                <a
                  href={settings?.facebookUrl || 'https://facebook.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-[#ddd5c9] hover:border-[#1a1816] hover:bg-[#1a1816] hover:text-[#fbf9f6] flex items-center justify-center text-[#1a1816] transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-3.5 h-3.5 stroke-[1.5]" />
                </a>
                <a
                  href={settings?.youtubeUrl || 'https://youtube.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-[#ddd5c9] hover:border-[#1a1816] hover:bg-[#1a1816] hover:text-[#fbf9f6] flex items-center justify-center text-[#1a1816] transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube className="w-3.5 h-3.5 stroke-[1.5]" />
                </a>
              </div>
            </div>

            {/* Column 2: The House (Quick Links) */}
            <div>
              <h4 className="cap font-medium text-[#1a1816] mb-3">The house</h4>
              <ul className="space-y-1 text-sm text-[#6f6a63]">
                <li>
                  <Link href="/" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/new-arrivals" className="block py-1 hover:text-[#1a1816] transition-colors">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link href="/collections" className="block py-1 hover:text-[#1a1816] transition-colors">
                    All Collections
                  </Link>
                </li>
                <li>
                  <Link href="/category/bridal" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Bridal Heritage
                  </Link>
                </li>
                <li>
                  <Link href="/sale" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Festive Sale
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="block py-1 hover:text-[#1a1816] transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Need Help */}
            <div>
              <h4 className="cap font-medium text-[#1a1816] mb-3">Need help</h4>
              <ul className="space-y-1 text-sm text-[#6f6a63]">
                <li>
                  <Link href="/track-order" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Admin Portal
                  </Link>
                </li>
                <li>
                  <Link href="/shipping-policy" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link href="/return-policy" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Returns &amp; Exchange
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="/privacy-policy" className="block py-1 hover:text-[#1a1816] transition-colors">
                    Privacy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Visit Our Boutique */}
            <div>
              <h4 className="cap font-medium text-[#1a1816] mb-3">Visit a store</h4>
              <div className="space-y-2.5 text-xs text-[#6f6a63]">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#b08d4f] shrink-0 mt-0.5 stroke-[1.5]" />
                  <span>{address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#b08d4f] shrink-0 stroke-[1.5]" />
                  <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-[#1a1816] transition-colors">
                    {phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#b08d4f] shrink-0 stroke-[1.5]" />
                  <a href={`mailto:${email}`} className="hover:text-[#1a1816] transition-colors">
                    {email}
                  </a>
                </div>

                {/* Google Map Thumbnail */}
                <div className="relative mt-2 rounded-[8px] overflow-hidden border border-[#ddd5c9] h-24 bg-[#fbf9f6]">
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
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#fbf9f6] text-center p-2">
                      <MapPin className="w-5 h-5 text-[#b08d4f] mb-1 stroke-[1.5]" />
                      <span className="cap text-[9px] text-[#1a1816]">Fort, Mumbai</span>
                    </div>
                  )}
                </div>

                <a
                  href={mapsDirections}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#1a1816] hover:text-[#b08d4f] atelier-link pt-1 transition-colors"
                >
                  <Navigation className="w-3 h-3" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>
          </div>

          {/* Copyright Row matching .copy */}
          <div className="mt-12 pt-6 border-t border-[#ddd5c9] flex flex-col sm:flex-row items-center justify-between text-xs text-[#6f6a63] gap-3">
            <p>© {currentYear} {shopName}. All rights reserved.</p>
            <p>Handcrafted with devotion for authentic Indian heritage.</p>
          </div>
        </div>
      </footer>

      {/* Aurelia Floating WhatsApp Concierge Button (.wa) */}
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
