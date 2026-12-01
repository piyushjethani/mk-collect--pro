'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Heart, ShoppingBag, User, Menu, X, Moon, Sun } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCustomerStore } from '@/store/customerStore';
import { useThemeStore } from '@/store/themeStore';
import MobileDrawer from './MobileDrawer';

export default function Header({ categories = [], festivals = [], occasions = [] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [megaOpen, setMegaOpen] = useState(false);
  const [hoveredTile, setHoveredTile] = useState(null);
  const searchInputRef = useRef(null);

  const cartItemsCount = useCartStore((state) => state.getTotalItems());
  const openCart = useCartStore((state) => state.openCart);
  const wishlistItemsCount = useWishlistStore((state) => state.getTotalItems());
  const isCustomerAuthenticated = useCustomerStore((state) => state.isAuthenticated);
  const theme = useThemeStore((state) => state.theme);
  const mountedTheme = useThemeStore((state) => state.mounted);
  const initTheme = useThemeStore((state) => state.initTheme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          setCompact(window.scrollY > 80);
          ticking = false;
        });
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close mega menu on navigation
  useEffect(() => {
    setMegaOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  // Curated portrait preview tiles for Mega Menu
  const megaTiles = [
    {
      label: categories[0]?.name || 'Lehengas',
      href: `/category/${categories[0]?.slug || 'lehengas'}`,
      image: categories[0]?.image || '/images/in-mc/ananya-navya.jpg',
    },
    {
      label: categories[1]?.name || 'Sarees',
      href: `/category/${categories[1]?.slug || 'sarees'}`,
      image: categories[1]?.image || '/images/in-mc/sharvari-wagh.jpg',
    },
    {
      label: categories[2]?.name || 'Couture',
      href: `/category/${categories[2]?.slug || 'bridal'}`,
      image: categories[2]?.image || '/images/in-mc/vaani-kapoor.jpg',
    },
  ];

  return (
    <>
      <header
        onMouseLeave={() => {
          setMegaOpen(false);
          setHoveredTile(null);
        }}
        className="sticky top-0 z-40 w-full bg-[var(--bg)]/95 backdrop-blur-md border-b border-[var(--line)] transition-all duration-300"
      >
        {/* Top Header Grid: Left Tabs / Center Wordmark / Right Minimal Icons */}
        <div
          className={`grid grid-cols-[auto_1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-8 lg:px-14 transition-all duration-300 ${
            compact ? 'py-1.5' : 'py-3.5'
          }`}
        >
          {/* Left: Mobile Burger OR Desktop Couture/Bridal Quick Tabs */}
          <div className="flex items-center">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden w-10 h-10 grid place-items-center -ml-2 text-[#1a1816] hover:text-[#b08d4f] transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5 stroke-[1.4]" />
            </button>

            <div className="hidden lg:flex items-center gap-4 cap">
              <Link
                href="/collections"
                className={`pb-0.5 transition-colors ${
                  pathname !== '/category/bridal'
                    ? 'border-b border-[#b08d4f] text-[#1a1816]'
                    : 'text-[#6f6a63] hover:text-[#1a1816]'
                }`}
              >
                Couture
              </Link>
              <Link
                href="/category/bridal"
                className={`pb-0.5 transition-colors ${
                  pathname === '/category/bridal'
                    ? 'border-b border-[#b08d4f] text-[#1a1816]'
                    : 'text-[#6f6a63] hover:text-[#1a1816]'
                }`}
              >
                Bridal
              </Link>
            </div>
          </div>

          {/* Center: Editorial Wordmark */}
          <Link href="/" className="text-center flex flex-col items-center group">
            <span className="font-serif text-[20px] sm:text-[26px] font-normal tracking-[0.22em] sm:tracking-[0.3em] text-[#1a1816] leading-none uppercase transition-colors group-hover:text-[#6f6a63]">
              MUSKAN
            </span>
            {!compact && (
              <small className="block font-sans font-normal text-[9px] tracking-[0.4em] text-[#6f6a63] uppercase mt-1 leading-none">
                COLLECTION · EST. 2015
              </small>
            )}
          </Link>

          {/* Right: Search, Wishlist, Cart, Account Icon Buttons */}
          <div className="flex items-center justify-end gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="w-10 h-10 grid place-items-center text-[var(--ink)] hover:text-[#b08d4f] transition-colors"
              aria-label="Search"
              aria-expanded={searchOpen}
            >
              {searchOpen ? (
                <X className="w-5 h-5 stroke-[1.4]" />
              ) : (
                <Search className="w-5 h-5 stroke-[1.4]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 grid place-items-center text-[var(--ink)] hover:text-[#b08d4f] transition-colors"
              aria-label={mountedTheme && theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={mountedTheme && theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            >
              {mountedTheme && theme === 'dark' ? (
                <Sun className="w-5 h-5 stroke-[1.4]" />
              ) : (
                <Moon className="w-5 h-5 stroke-[1.4]" />
              )}
            </button>

            <Link
              href="/wishlist"
              className="relative w-10 h-10 grid place-items-center text-[var(--ink)] hover:text-[#b08d4f] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 stroke-[1.4]" />
              {wishlistItemsCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#b08d4f] text-white text-[10px] font-normal grid place-items-center leading-none">
                  {wishlistItemsCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative w-10 h-10 grid place-items-center text-[#1a1816] hover:text-[#b08d4f] transition-colors"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.4]" />
              {cartItemsCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#b08d4f] text-white text-[10px] font-normal grid place-items-center leading-none">
                  {cartItemsCount}
                </span>
              )}
            </button>

            <Link
              href={isCustomerAuthenticated ? '/account' : '/auth'}
              className="relative w-10 h-10 grid place-items-center text-[#1a1816] hover:text-[#b08d4f] transition-colors"
              title={isCustomerAuthenticated ? 'My Account' : 'Sign In / Create Account'}
              aria-label={isCustomerAuthenticated ? 'My Account' : 'Sign In'}
            >
              <User className="w-5 h-5 stroke-[1.4]" />
              {isCustomerAuthenticated && (
                <span className="absolute top-2 right-1.5 w-2 h-2 rounded-full bg-[#b08d4f]" />
              )}
            </Link>
          </div>
        </div>

        {/* Expandable Minimalist Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#ddd5c9] bg-[#fbf9f6] px-4 sm:px-8 lg:px-14 py-3 animate-in fade-in slide-in-from-top-1 duration-200">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center gap-3 border-b border-[#1a1816] pb-1.5">
              <Search className="w-4 h-4 text-[#6f6a63] stroke-[1.4] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lehengas, sarees, kurtis, bridal edits..."
                className="flex-1 bg-transparent border-0 text-sm text-[#1a1816] placeholder:text-[#6f6a63] focus:outline-none font-light"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-[#6f6a63] hover:text-[#1a1816] cap"
                >
                  Clear
                </button>
              )}
              <button type="submit" className="cap text-[#1a1816] hover:text-[#b08d4f] pl-2">
                Search
              </button>
            </form>
          </div>
        )}

        {/* Second Row: Desktop Centered Navigation */}
        <nav
          aria-label="Primary"
          className={`hidden lg:flex justify-center items-center gap-[clamp(14px,2.4vw,34px)] px-4 transition-all duration-300 cap ${
            compact ? 'pb-2' : 'pb-3.5'
          }`}
        >
          <Link
            href="/"
            className="py-1.5 border-b border-transparent hover:border-[var(--ink)] transition-colors"
          >
            Home
          </Link>
          <Link
            href="/new-arrivals"
            className="py-1.5 border-b border-transparent hover:border-[var(--ink)] transition-colors"
          >
            New Arrivals
          </Link>
          <Link
            href="/category/lehengas"
            className="py-1.5 border-b border-transparent hover:border-[var(--ink)] transition-colors"
          >
            Ethnic Wear
          </Link>
          <Link
            href="/category/western-wear"
            className="py-1.5 border-b border-transparent hover:border-[var(--ink)] transition-colors"
          >
            Western Wear
          </Link>

          {/* Collections Mega Menu Trigger */}
          <button
            type="button"
            onClick={() => setMegaOpen((prev) => !prev)}
            onMouseEnter={() => setMegaOpen(true)}
            aria-haspopup="true"
            aria-expanded={megaOpen}
            className={`py-1.5 border-b transition-colors ${
              megaOpen ? 'border-[var(--ink)]' : 'border-transparent hover:border-[var(--ink)]'
            }`}
          >
            Collections
          </button>

          <Link
            href="/festival"
            className="py-1.5 border-b border-transparent hover:border-[var(--ink)] transition-colors"
          >
            Festival Special
          </Link>
          <Link
            href="/collections"
            className="py-1.5 border-b border-transparent hover:border-[var(--ink)] transition-colors"
          >
            Occasions
          </Link>
          <Link
            href="/sale"
            className="py-1.5 border-b border-transparent hover:border-[var(--ink)] text-[#b08d4f] transition-colors"
          >
            Sale
          </Link>
          <Link
            href="/about"
            className="py-1.5 border-b border-transparent hover:border-[var(--ink)] transition-colors"
          >
            About Us
          </Link>
          <Link
            href="/contact"
            className="py-1.5 border-b border-transparent hover:border-[var(--ink)] transition-colors"
          >
            Contact
          </Link>
        </nav>

        {/* Aurelia-Style Mega Menu Panel */}
        <div
          role="region"
          aria-label="Collections Mega Menu"
          onMouseLeave={() => setHoveredTile(null)}
          className={`hidden lg:grid absolute left-0 right-0 top-full bg-[#fbf9f6] border-b border-[#ddd5c9] grid-cols-[auto_auto_auto_1fr] gap-12 px-14 py-8 transition-all duration-300 ${
            megaOpen
              ? 'opacity-100 visible translate-y-0 shadow-rose'
              : 'opacity-0 invisible -translate-y-1.5 pointer-events-none'
          }`}
        >
          {/* Column 1: Categories */}
          <div className="min-w-[140px]">
            <h4 className="cap font-medium text-[#1a1816] mb-3">Categories</h4>
            <div className="space-y-1 text-sm">
              {categories.slice(0, 6).map((cat, idx) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onMouseEnter={() => setHoveredTile(idx % 3)}
                  className="block py-1 text-[#6f6a63] hover:text-[#1a1816] transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
              <Link
                href="/collections"
                onMouseEnter={() => setHoveredTile(0)}
                className="block py-1 text-[#1a1816] font-normal underline underline-offset-4 mt-1"
              >
                View All
              </Link>
            </div>
          </div>

          {/* Column 2: Festival Special */}
          <div className="min-w-[140px]">
            <h4 className="cap font-medium text-[#1a1816] mb-3">Festivals</h4>
            <div className="space-y-1 text-sm">
              {festivals.slice(0, 6).map((fest, idx) => (
                <Link
                  key={fest.id}
                  href={`/festival/${fest.slug}`}
                  onMouseEnter={() => setHoveredTile((idx + 1) % 3)}
                  className="block py-1 text-[#6f6a63] hover:text-[#1a1816] transition-colors"
                >
                  {fest.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Column 3: Occasions */}
          <div className="min-w-[140px]">
            <h4 className="cap font-medium text-[#1a1816] mb-3">Occasions</h4>
            <div className="space-y-1 text-sm">
              {occasions.slice(0, 6).map((occ, idx) => (
                <Link
                  key={occ.id}
                  href={`/occasion/${occ.slug}`}
                  onMouseEnter={() => setHoveredTile((idx + 2) % 3)}
                  className="block py-1 text-[#6f6a63] hover:text-[#1a1816] transition-colors"
                >
                  {occ.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Column 4: 3 Editorial Portrait Tiles (dim others & lift active) */}
          <div className="grid grid-cols-3 gap-3 max-w-[540px] justify-self-end w-full">
            {megaTiles.map((tile, idx) => {
              const isAnyHovered = hoveredTile !== null;
              const isActive = hoveredTile === idx;
              return (
                <Link
                  key={idx}
                  href={tile.href}
                  onMouseEnter={() => setHoveredTile(idx)}
                  className={`relative aspect-[3/4] overflow-hidden bg-[#f1ece4] transition-all duration-400 block group ${
                    isAnyHovered && !isActive ? 'saturate-[0.55] brightness-90' : ''
                  } ${isActive ? '-translate-y-1' : ''}`}
                >
                  <Image
                    src={tile.image}
                    alt={tile.label}
                    fill
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    sizes="180px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 right-3 text-center text-[#fbf9f6] cap text-[10px]">
                    {tile.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <MobileDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        categories={categories}
        festivals={festivals}
        occasions={occasions}
      />
    </>
  );
}
