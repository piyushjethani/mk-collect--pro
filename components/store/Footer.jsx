'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Youtube,
  Navigation,
} from 'lucide-react';

export default function Footer({ settings }) {
  const currentYear = new Date().getFullYear();

  const shopName = settings?.shopName || 'Muskan Collection';
  const founderName = settings?.founderName || 'Piyush Jethani';
  const tagline = settings?.tagline || 'Elegance in Every Thread';
  const phone = settings?.phone || '+91 98293 56967';
  const email = settings?.email || 'contact@muskancollection.com';
  const address = settings?.address || 'Shop No. 12-14, Heritage Couture Plaza, Fashion Street, Fort, Mumbai, Maharashtra 400001';
  const mapsEmbed = settings?.googleMapsEmbedUrl;
  const mapsDirections = settings?.googleMapsDirectionsUrl || 'https://maps.google.com/?q=Fashion+Street+Fort+Mumbai';

  return (
    <footer className="bg-burgundy text-white pt-16 pb-24 lg:pb-12 border-t-2 border-champagne/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-12 border-b border-white/15">
          {/* Column 1: Brand & Founder */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="relative w-12 h-12 rounded-full bg-white/10 p-1 flex items-center justify-center border border-champagne/40">
                <Image
                  src="/logo/logo.png"
                  alt="Muskan Collection"
                  fill
                  className="object-contain p-1"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-xl font-bold tracking-wider text-white">
                  MUSKAN
                </span>
                <span className="text-[10px] tracking-[0.25em] text-champagne font-medium">
                  COLLECTION
                </span>
              </div>
            </Link>

            <p className="font-serif italic text-rose-light text-sm">
              &ldquo;{tagline}&rdquo;
            </p>

            <p className="text-xs text-white/80 leading-relaxed font-light">
              Premium Indian women&apos;s ethnic and bridal couture boutique. Handcrafted luxury
              lehengas, sarees, gowns, and bespoke ensembles since 2015.
            </p>

            <div className="pt-2 text-xs text-champagne font-medium">
              Founder: <span className="text-white font-semibold">{founderName}</span>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href={settings?.instagramUrl || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-champagne hover:text-ink flex items-center justify-center text-white transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={settings?.facebookUrl || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-champagne hover:text-ink flex items-center justify-center text-white transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={settings?.youtubeUrl || 'https://youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-champagne hover:text-ink flex items-center justify-center text-white transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-serif text-base font-bold text-champagne mb-4 tracking-wide">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li>
                <Link href="/" className="hover:text-champagne transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/new-arrivals" className="hover:text-champagne transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-champagne transition-colors">
                  All Collections
                </Link>
              </li>
              <li>
                <Link href="/category/bridal" className="hover:text-champagne transition-colors">
                  Bridal Heritage
                </Link>
              </li>
              <li>
                <Link href="/sale" className="hover:text-champagne transition-colors">
                  Festive Sale & Offers
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-champagne transition-colors">
                  About Boutique
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-champagne transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Support */}
          <div>
            <h4 className="font-serif text-base font-bold text-champagne mb-4 tracking-wide">
              Customer Support
            </h4>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li>
                <Link href="/track-order" className="hover:text-champagne transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-champagne transition-colors">
                  Admin Login
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-champagne transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-champagne transition-colors">
                  Return & Exchange Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-champagne transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-champagne transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Google Map */}
          <div>
            <h4 className="font-serif text-base font-bold text-champagne mb-4 tracking-wide">
              Visit Our Boutique
            </h4>
            <div className="space-y-3 text-xs text-white/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-champagne shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-champagne shrink-0" />
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-champagne">
                  {phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-champagne shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-champagne">
                  {email}
                </a>
              </div>

              {/* Google Map Thumbnail Embed */}
              <div className="relative mt-3 rounded-lg overflow-hidden border border-champagne/30 h-28 bg-ink/40">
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
                  <div className="w-full h-full flex flex-col items-center justify-center bg-deep-rose/40 text-center p-2">
                    <MapPin className="w-6 h-6 text-champagne mb-1" />
                    <span className="text-[11px] font-medium text-white">Fort, Mumbai</span>
                  </div>
                )}
              </div>

              <a
                href={mapsDirections}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-champagne hover:underline font-medium pt-1"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Get Directions via Google Maps →</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-white/60 text-center sm:text-left gap-3">
          <p>© {currentYear} {shopName}. All Rights Reserved.</p>
          <p className="text-[11px] text-white/50">
            Handcrafted with devotion for authentic Indian heritage.
          </p>
        </div>
      </div>
    </footer>
  );
}
