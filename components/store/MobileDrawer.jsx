'use client';

import { useState } from 'react';
import Link from 'next/link';
import { X, ChevronRight, Phone, MessageCircle, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore } from '@/store/themeStore';

export default function MobileDrawer({ isOpen, onClose, categories = [], festivals = [], occasions = [] }) {
  const [activeTab, setActiveTab] = useState('menu');
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex lg:hidden">
        {/* Scrim */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        />

        {/* Panel */}
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ type: 'tween', duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
          className="relative w-4/5 max-w-sm bg-[#fbf9f6] h-full shadow-2xl flex flex-col z-10 overflow-y-auto border-r border-[#ddd5c9]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#ddd5c9]">
            <div className="flex flex-col">
              <span className="font-serif text-lg tracking-[0.25em] text-[#1a1816] uppercase leading-none">
                MUSKAN
              </span>
              <span className="font-sans text-[8px] tracking-[0.35em] text-[#6f6a63] uppercase mt-1">
                COLLECTION · EST. 2015
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-[#1a1816] hover:text-[#b08d4f] transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5 stroke-[1.4]" />
            </button>
          </div>

          {/* Quick Tabs */}
          <div className="flex border-b border-[#ddd5c9] cap">
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex-1 py-3.5 text-center border-b transition-colors ${
                activeTab === 'menu'
                  ? 'border-[#1a1816] text-[#1a1816] bg-[#f1ece4]/40'
                  : 'border-transparent text-[#6f6a63]'
              }`}
            >
              Menu
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex-1 py-3.5 text-center border-b transition-colors ${
                activeTab === 'categories'
                  ? 'border-[#1a1816] text-[#1a1816] bg-[#f1ece4]/40'
                  : 'border-transparent text-[#6f6a63]'
              }`}
            >
              Categories
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 py-5 px-5 overflow-y-auto">
            {activeTab === 'menu' ? (
              <ul className="space-y-3 text-sm text-[#1a1816]">
                <li>
                  <Link href="/" onClick={onClose} className="block py-1.5 hover:text-[#b08d4f]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/new-arrivals" onClick={onClose} className="block py-1.5 hover:text-[#b08d4f]">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link href="/category/lehengas" onClick={onClose} className="block py-1.5 hover:text-[#b08d4f]">
                    Ethnic Wear
                  </Link>
                </li>
                <li>
                  <Link href="/category/western-wear" onClick={onClose} className="block py-1.5 hover:text-[#b08d4f]">
                    Western Wear
                  </Link>
                </li>

                {/* Festivals */}
                {festivals.length > 0 && (
                  <div className="pt-4 border-t border-[#ddd5c9]">
                    <span className="cap text-[10px] text-[#b08d4f] block mb-2.5">
                      Festival Specials
                    </span>
                    {festivals.map((f) => (
                      <Link
                        key={f.id}
                        href={`/festival/${f.slug}`}
                        onClick={onClose}
                        className="flex items-center justify-between py-1.5 text-xs text-[#6f6a63] hover:text-[#1a1816]"
                      >
                        <span>{f.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#ddd5c9]" />
                      </Link>
                    ))}
                  </div>
                )}

                {/* Occasions */}
                {occasions.length > 0 && (
                  <div className="pt-4 border-t border-[#ddd5c9]">
                    <span className="cap text-[10px] text-[#b08d4f] block mb-2.5">
                      Shop by Occasion
                    </span>
                    {occasions.map((o) => (
                      <Link
                        key={o.id}
                        href={`/occasion/${o.slug}`}
                        onClick={onClose}
                        className="flex items-center justify-between py-1.5 text-xs text-[#6f6a63] hover:text-[#1a1816]"
                      >
                        <span>{o.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#ddd5c9]" />
                      </Link>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-[#ddd5c9] space-y-2">
                  <Link href="/sale" onClick={onClose} className="block py-1.5 text-[#b08d4f]">
                    Sale & Offers
                  </Link>
                  <Link href="/about" onClick={onClose} className="block py-1.5 hover:text-[#b08d4f]">
                    About Boutique
                  </Link>
                  <Link href="/contact" onClick={onClose} className="block py-1.5 hover:text-[#b08d4f]">
                    Contact Us
                  </Link>
                </div>
              </ul>
            ) : (
              <ul className="space-y-1">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/category/${cat.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between py-2.5 text-sm text-[#1a1816] hover:text-[#b08d4f] border-b border-[#ddd5c9]/60"
                    >
                      <span>{cat.name}</span>
                      <ChevronRight className="w-4 h-4 text-[#6f6a63]" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Contact Strip */}
          <div className="p-5 border-t border-[var(--line)] bg-[var(--bg2)] space-y-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-center gap-2 py-2.5 border border-[var(--line)] text-[var(--ink)] hover:border-[var(--ink)] cap text-[10px] transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
            <a
              href="https://wa.me/919829356967?text=Hello%20Muskan%20Collection,%20I%20have%20an%20enquiry"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#25a35a] hover:bg-[#1f8a4b] text-white cap text-[10px] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Atelier</span>
            </a>
            <a
              href="tel:+919829356967"
              className="w-full flex items-center justify-center gap-2 py-2.5 border border-[var(--btn)] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] cap text-[10px] transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Boutique</span>
            </a>
            <p className="text-[10px] text-center text-[#6f6a63] pt-1 tracking-wide">
              Est. 2015 · Founder: Piyush Jethani
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
