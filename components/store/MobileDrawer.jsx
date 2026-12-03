'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { X, ChevronRight, ChevronDown, Phone, MessageCircle, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore, THEME_META } from '@/store/themeStore';

export default function MobileDrawer({ isOpen, onClose, categories = [], festivals = [], occasions = [] }) {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState('menu');
  const [expandedCats, setExpandedCats] = useState({});
  const [expandedGroup, setExpandedGroup] = useState('festivals');
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  if (!isOpen) return null;

  const toggleCategoryAccordion = (catId) => {
    setExpandedCats((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const mobileLinkClass = (active) =>
    `block px-3.5 py-2.5 rounded transition-colors duration-200 ${
      active
        ? 'bg-[#FFFFFF] text-[#171717] border border-[#DDD6CA] font-medium'
        : 'text-[#252525] dark:text-[#F8F5EF] hover:text-[#B69A69]'
    }`;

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

        {/* Slide-Out Luxury Drawer Panel */}
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ type: 'tween', duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
          className="relative w-4/5 max-w-sm bg-[var(--bg)] h-full shadow-2xl flex flex-col z-10 overflow-y-auto border-r border-[var(--border)]"
        >
          {/* Shorter Mobile Combination Mark Logo Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-[#0A0908] border-b border-[rgba(212,175,55,0.25)]">
            <Link
              href="/"
              onClick={onClose}
              aria-label="Muskan Collection — Since 2002 Home"
              className="flex items-center gap-3 min-w-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-md"
            >
              <div className="w-11 h-11 rounded-full bg-[#0A0908] border border-[#D4AF37] overflow-hidden shrink-0 flex items-center justify-center">
                <Image
                  src="/logo/brand-emblem.jpg"
                  alt="Muskan Collection Logo"
                  width={44}
                  height={44}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-serif text-[18px] font-semibold tracking-[0.18em] uppercase leading-tight mc-brand-title truncate">
                  Muskan
                </span>
                <span className="font-sans text-xs tracking-[0.22em] text-[#BDB5A8] uppercase mt-0.5 leading-none truncate">
                  Collection · Since 2002
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 grid place-items-center text-[#F5F1EA] hover:text-[#D4AF37] transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5 stroke-[1.6]" />
            </button>
          </div>

          {/* Menu / Categories Switcher */}
          <div className="grid grid-cols-2 border-b border-[#DDD6CA] dark:border-[#2e2b26] text-xs tracking-[0.2em] uppercase">
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className={`py-3.5 text-center border-b-2 transition-colors ${
                activeTab === 'menu'
                  ? 'border-[#B69A69] text-[#171717] bg-[#FFFFFF] dark:bg-[#22201c] dark:text-[#FFFFFF]'
                  : 'border-transparent text-[#252525]/70 dark:text-[#F8F5EF]/70'
              }`}
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`py-3.5 text-center border-b-2 transition-colors ${
                activeTab === 'categories'
                  ? 'border-[#B69A69] text-[#171717] bg-[#FFFFFF] dark:bg-[#22201c] dark:text-[#FFFFFF]'
                  : 'border-transparent text-[#252525]/70 dark:text-[#F8F5EF]/70'
              }`}
            >
              Categories
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 py-5 px-4 overflow-y-auto">
            {activeTab === 'menu' ? (
              <div className="space-y-1.5 text-sm">
                <Link href="/" onClick={onClose} className={mobileLinkClass(pathname === '/')}>
                  Home
                </Link>
                <Link
                  href="/new-arrivals"
                  onClick={onClose}
                  className={mobileLinkClass(pathname === '/new-arrivals')}
                >
                  New Arrivals
                </Link>
                <Link
                  href="/category/lehengas"
                  onClick={onClose}
                  className={mobileLinkClass(pathname === '/category/lehengas')}
                >
                  Ethnic Wear
                </Link>
                <Link
                  href="/category/western-wear"
                  onClick={onClose}
                  className={mobileLinkClass(pathname === '/category/western-wear')}
                >
                  Western Wear
                </Link>
                <Link
                  href="/collections"
                  onClick={onClose}
                  className={mobileLinkClass(pathname === '/collections')}
                >
                  Collections
                </Link>
                <Link
                  href="/festival"
                  onClick={onClose}
                  className={mobileLinkClass(pathname.startsWith('/festival'))}
                >
                  Festival Special
                </Link>

                {/* Accordion: Festival Specials */}
                {festivals.length > 0 && (
                  <div className="pt-3 mt-2 border-t border-[#DDD6CA] dark:border-[#2e2b26]">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedGroup((prev) => (prev === 'festivals' ? '' : 'festivals'))
                      }
                      className="w-full flex items-center justify-between py-2 px-2 text-xs tracking-[0.2em] uppercase text-[#B69A69]"
                    >
                      <span>Festivals</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          expandedGroup === 'festivals' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {expandedGroup === 'festivals' && (
                      <div className="space-y-1 pl-2 pb-2">
                        {festivals.map((f) => (
                          <Link
                            key={f.id}
                            href={`/festival/${f.slug}`}
                            onClick={onClose}
                            className="flex items-center justify-between py-1.5 px-2 text-xs text-[#252525]/80 dark:text-[#F8F5EF]/80 hover:text-[#B69A69]"
                          >
                            <span>{f.name}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#DDD6CA]" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Accordion: Occasions */}
                {occasions.length > 0 && (
                  <div className="pt-2 border-t border-[#DDD6CA] dark:border-[#2e2b26]">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedGroup((prev) => (prev === 'occasions' ? '' : 'occasions'))
                      }
                      className="w-full flex items-center justify-between py-2 px-2 text-xs tracking-[0.2em] uppercase text-[#B69A69]"
                    >
                      <span>Occasions</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          expandedGroup === 'occasions' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {expandedGroup === 'occasions' && (
                      <div className="space-y-1 pl-2 pb-2">
                        {occasions.map((o) => (
                          <Link
                            key={o.id}
                            href={`/occasion/${o.slug}`}
                            onClick={onClose}
                            className="flex items-center justify-between py-1.5 px-2 text-xs text-[#252525]/80 dark:text-[#F8F5EF]/80 hover:text-[#B69A69]"
                          >
                            <span>{o.name}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#DDD6CA]" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-3 mt-2 border-t border-[#DDD6CA] dark:border-[#2e2b26] space-y-1">
                  <Link
                    href="/sale"
                    onClick={onClose}
                    className={`block px-3.5 py-2 text-[#B69A69] ${
                      pathname === '/sale' ? 'bg-[#FFFFFF] border border-[#DDD6CA]' : ''
                    }`}
                  >
                    Sale &amp; Offers
                  </Link>
                  <Link href="/about" onClick={onClose} className={mobileLinkClass(pathname === '/about')}>
                    About Us
                  </Link>
                  <Link href="/contact" onClick={onClose} className={mobileLinkClass(pathname === '/contact')}>
                    Contact Us
                  </Link>
                  <Link
                    href="/track-order"
                    onClick={onClose}
                    className={mobileLinkClass(pathname === '/track-order')}
                  >
                    Track Order
                  </Link>
                </div>
              </div>
            ) : (
              /* Accordion-Style Category Menus with Subcategories */
              <div className="divide-y divide-[#DDD6CA] dark:divide-[#2e2b26]">
                {categories.map((cat) => {
                  const hasSubs = cat.subcategories && cat.subcategories.length > 0;
                  const isExpanded = Boolean(expandedCats[cat.id]);

                  return (
                    <div key={cat.id} className="py-1">
                      <div className="flex items-center justify-between">
                        <Link
                          href={`/category/${cat.slug}`}
                          onClick={onClose}
                          className="flex-1 py-2.5 px-2 text-sm text-[#252525] dark:text-[#F8F5EF] hover:text-[#B69A69] transition-colors"
                        >
                          {cat.name}
                        </Link>
                        {hasSubs && (
                          <button
                            type="button"
                            onClick={() => toggleCategoryAccordion(cat.id)}
                            className="p-2 text-[#252525]/70 dark:text-[#F8F5EF]/70 hover:text-[#B69A69] transition-colors"
                            aria-expanded={isExpanded}
                            aria-label={`Toggle ${cat.name} subcategories`}
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isExpanded ? 'rotate-180 text-[#B69A69]' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {hasSubs && isExpanded && (
                        <div className="pl-4 pb-2.5 space-y-1.5 border-l border-[#B69A69]/40 ml-2">
                          {cat.subcategories.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/category/${cat.slug}?subcategory=${encodeURIComponent(sub.slug)}`}
                              onClick={onClose}
                              className="block py-1 text-xs text-[#252525]/75 dark:text-[#F8F5EF]/75 hover:text-[#B69A69]"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Utility & Concierge Strip */}
          <div className="p-5 border-t border-[#DDD6CA] dark:border-[#2e2b26] bg-[#FFFFFF]/65 dark:bg-[#111111]/60 space-y-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-center gap-2 py-2.5 border border-[#DDD6CA] dark:border-[#2e2b26] bg-[#F8F5EF] dark:bg-[#171717] text-[#171717] dark:text-[#F8F5EF] hover:border-[#B69A69] text-xs tracking-[0.2em] uppercase transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>{THEME_META.light.label}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>{THEME_META.dark.label}</span>
                </>
              )}
            </button>
            <a
              href="https://wa.me/919829356967?text=Hello%20Muskan%20Collection,%20I%20have%20an%20enquiry"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#25a35a] hover:bg-[#1f8a4b] text-white text-xs tracking-[0.2em] uppercase transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Atelier</span>
            </a>
            <a
              href="tel:+919829356967"
              className="w-full flex items-center justify-center gap-2 py-2.5 border border-[#171717] dark:border-[#F8F5EF] text-[#171717] dark:text-[#F8F5EF] hover:bg-[#171717] hover:text-white text-xs tracking-[0.2em] uppercase transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Boutique</span>
            </a>
            <p className="text-xs text-center text-[#252525]/65 dark:text-[#F8F5EF]/60 pt-1 tracking-wide">
              Since 2002 · Founder: Piyush Jethani
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
