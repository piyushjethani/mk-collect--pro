'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, ChevronRight, Phone, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MobileDrawer({ isOpen, onClose, categories = [], festivals = [], occasions = [] }) {
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' | 'categories'

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex lg:hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-ink/60 backdrop-blur-sm"
        />

        {/* Drawer Panel */}
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl flex flex-col z-10 overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-rose-light bg-blush/30">
            <div className="flex items-center gap-2">
              <div className="relative w-8 h-8">
                <Image src="/logo/logo.png" alt="Logo" fill className="object-contain" />
              </div>
              <span className="font-serif font-bold text-burgundy text-base">MUSKAN COLLECTION</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-deep-rose hover:bg-rose-light"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Tabs */}
          <div className="flex border-b border-rose-light text-xs font-semibold">
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex-1 py-3 text-center border-b-2 transition-colors ${
                activeTab === 'menu'
                  ? 'border-burgundy text-burgundy bg-blush/20'
                  : 'border-transparent text-ink/60 hover:text-ink'
              }`}
            >
              Navigation
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex-1 py-3 text-center border-b-2 transition-colors ${
                activeTab === 'categories'
                  ? 'border-burgundy text-burgundy bg-blush/20'
                  : 'border-transparent text-ink/60 hover:text-ink'
              }`}
            >
              Categories
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 py-4 px-4 overflow-y-auto">
            {activeTab === 'menu' ? (
              <ul className="space-y-3 text-sm font-medium text-ink">
                <li>
                  <Link href="/" onClick={onClose} className="block py-2 hover:text-burgundy">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/new-arrivals" onClick={onClose} className="block py-2 text-burgundy font-semibold">
                    New Arrivals ✨
                  </Link>
                </li>
                <li>
                  <Link href="/category/lehengas" onClick={onClose} className="block py-2 hover:text-burgundy">
                    Ethnic Wear
                  </Link>
                </li>
                <li>
                  <Link href="/category/western-wear" onClick={onClose} className="block py-2 hover:text-burgundy">
                    Western Wear
                  </Link>
                </li>

                {/* Festivals accordion */}
                <div className="pt-2 border-t border-rose-light/60">
                  <span className="text-[11px] uppercase tracking-wider text-deep-rose font-bold block mb-2">
                    Festival Specials
                  </span>
                  {festivals.map((f) => (
                    <Link
                      key={f.id}
                      href={`/festival/${f.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between py-1.5 text-xs text-ink/80 hover:text-burgundy"
                    >
                      <span>{f.name}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-rose-gold" />
                    </Link>
                  ))}
                </div>

                {/* Occasions accordion */}
                <div className="pt-2 border-t border-rose-light/60">
                  <span className="text-[11px] uppercase tracking-wider text-deep-rose font-bold block mb-2">
                    Shop by Occasion
                  </span>
                  {occasions.map((o) => (
                    <Link
                      key={o.id}
                      href={`/occasion/${o.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between py-1.5 text-xs text-ink/80 hover:text-burgundy"
                    >
                      <span>{o.name}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-rose-gold" />
                    </Link>
                  ))}
                </div>

                <div className="pt-2 border-t border-rose-light/60">
                  <Link href="/sale" onClick={onClose} className="block py-2 text-burgundy font-bold">
                    Sale & Offers %
                  </Link>
                  <Link href="/about" onClick={onClose} className="block py-2 hover:text-burgundy">
                    About Boutique
                  </Link>
                  <Link href="/contact" onClick={onClose} className="block py-2 hover:text-burgundy">
                    Contact Us
                  </Link>
                </div>
              </ul>
            ) : (
              <ul className="space-y-3">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/category/${cat.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between py-2 text-sm text-ink hover:text-burgundy border-b border-rose-light/40"
                    >
                      <span>{cat.name}</span>
                      <ChevronRight className="w-4 h-4 text-rose-gold" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Footer Contact Strip */}
          <div className="p-4 border-t border-rose-light bg-blush/30 space-y-2">
            <a
              href="https://wa.me/919829356967?text=Hello%20Muskan%20Collection,%20I%20have%20an%20enquiry"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
            <a
              href="tel:+919829356967"
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-burgundy text-burgundy hover:bg-blush text-xs font-semibold transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Boutique</span>
            </a>
            <p className="text-[10px] text-center text-deep-rose/70 pt-1">
              Trusted Boutique Since 2015 · Founder: Piyush Jethani
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
