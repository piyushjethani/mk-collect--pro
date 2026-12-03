'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Moon,
  Sun,
  ChevronDown,
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCustomerStore } from '@/store/customerStore';
import { useThemeStore, THEME_META } from '@/store/themeStore';
import { toast } from 'sonner';
import MobileDrawer from './MobileDrawer';

export default function Header({ categories = [], festivals = [], occasions = [] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [elevated, setElevated] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null); // 'collections' | 'ethnic' | 'western' | 'occasions' | null
  const [hoveredTile, setHoveredTile] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const searchInputRef = useRef(null);
  const lastScrollYRef = useRef(0);

  const cartItemsCount = useCartStore((state) => state.getTotalItems());
  const openCart = useCartStore((state) => state.openCart);
  const wishlistItemsCount = useWishlistStore((state) => state.getTotalItems());
  const isCustomerAuthenticated = useCustomerStore((state) => state.isAuthenticated);
  const theme = useThemeStore((state) => state.theme);
  const mountedTheme = useThemeStore((state) => state.mounted);
  const initTheme = useThemeStore((state) => state.initTheme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  useEffect(() => {
    setHydrated(true);
    initTheme();
  }, [initTheme]);

  const handleThemeToggle = () => {
    const nextTheme = toggleTheme();
    toast.success(`Theme: ${THEME_META[nextTheme]?.label || nextTheme}`);
  };

  // Smart scroll: hide smoothly on downward scroll, reveal cleanly on upward scroll
  useEffect(() => {
    lastScrollYRef.current = window.scrollY || 0;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const currentY = Math.max(0, window.scrollY || 0);
        const delta = currentY - lastScrollYRef.current;

        setCompact(currentY > 75);
        setElevated(currentY > 18);

        if (currentY <= 75 || searchOpen || mobileDrawerOpen) {
          setHeaderVisible(true);
          lastScrollYRef.current = currentY;
        } else if (delta > 8) {
          setHeaderVisible(false);
          setActiveDropdown(null);
          lastScrollYRef.current = currentY;
        } else if (delta < -6) {
          setHeaderVisible(true);
          lastScrollYRef.current = currentY;
        }

        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [searchOpen, mobileDrawerOpen]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveDropdown(null);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setActiveDropdown(null);
    setSearchOpen(false);
    setHeaderVisible(true);
  }, [pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  const ethnicCategories = categories.filter((c) =>
    ['lehengas', 'sarees', 'kurta-sets', 'suits', 'bridal', 'dhupata'].includes(c.slug)
  );
  const westernCategories = categories.filter((c) =>
    ['western-wear', 'gowns'].includes(c.slug)
  );

  const isActivePath = (key) => {
    if (key === 'home') return pathname === '/';
    if (key === 'new-arrivals') return pathname === '/new-arrivals';
    if (key === 'ethnic') {
      return ['/category/lehengas', '/category/sarees', '/category/kurta-sets', '/category/suits', '/category/dhupata'].includes(
        pathname
      );
    }
    if (key === 'western') {
      return ['/category/western-wear', '/category/gowns'].includes(pathname);
    }
    if (key === 'collections') return pathname === '/collections' || activeDropdown === 'collections';
    if (key === 'festival') return pathname.startsWith('/festival');
    if (key === 'occasions') return pathname.startsWith('/occasion') || activeDropdown === 'occasions';
    if (key === 'sale') return pathname === '/sale';
    if (key === 'about') return pathname === '/about';
    if (key === 'contact') return pathname === '/contact';
    return false;
  };

  const navLinkStyle = (active, isAccent = false) =>
    `group relative inline-flex items-center gap-1 py-3 text-[14px] tracking-[0.06em] uppercase font-medium transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0908] rounded-sm ${
      active
        ? 'text-[#D4AF37]'
        : isAccent
          ? 'text-[#E6C766] hover:text-[#FFFFFF]'
          : 'text-[#F5F1EA] hover:text-[#D4AF37]'
    }`;

  const underlineStyle = (active) =>
    `pointer-events-none absolute left-0 right-0 bottom-0 h-[2px] bg-[#D4AF37] origin-center transition-transform duration-300 ${
      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
    }`;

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

  const activeDropdownCategoryList =
    activeDropdown === 'ethnic'
      ? ethnicCategories.length > 0
        ? ethnicCategories
        : categories.slice(0, 4)
      : westernCategories.length > 0
        ? westernCategories
        : categories.slice(4, 6);

  return (
    <>
      <header
        onMouseLeave={() => {
          setActiveDropdown(null);
          setHoveredTile(null);
        }}
        className={`sticky top-0 z-40 w-full bg-[#0A0908]/95 backdrop-blur-md border-b border-[rgba(212,175,55,0.25)] transition-[transform,box-shadow,background-color] duration-300 ease-out motion-reduce:transition-none will-change-transform ${
          headerVisible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
        } ${elevated && headerVisible ? 'shadow-[0_14px_34px_-12px_rgba(0,0,0,0.65)]' : ''}`}
      >
        {/* Row 1: Spacious Main Header (Top-Left Combination Mark Logo | Center Couture Switcher | Right Icons) */}
        <div
          className={`max-w-7xl mx-auto grid grid-cols-[1fr_auto] lg:grid-cols-[auto_1fr_auto] items-center px-4 sm:px-8 lg:px-14 gap-4 transition-all duration-300 ${
            compact ? 'py-2' : 'py-3 sm:py-4'
          }`}
        >
          {/* Top-Left: Combination Mark Logo */}
          <div className="flex items-center min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-3 sm:gap-4 group rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0908]"
              aria-label="Muskan Collection — Since 2002 Home"
            >
              <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0A0908] border border-[#D4AF37] overflow-hidden shrink-0 flex items-center justify-center shadow-[0_2px_14px_rgba(212,175,55,0.18)] transition-transform duration-300 group-hover:scale-[1.04]">
                <Image
                  src="/logo/brand-emblem.jpg"
                  alt="Muskan Collection Logo"
                  width={48}
                  height={48}
                  priority
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex flex-col items-start min-w-0">
                <span className="font-serif text-[18px] sm:text-[23px] xl:text-[25px] font-semibold tracking-[0.18em] uppercase leading-tight mc-brand-title whitespace-nowrap">
                  Muskan Collection
                </span>
                <div className="flex items-center gap-2 mt-1 w-full">
                  <span aria-hidden="true" className="h-px w-4 sm:w-6 bg-[#D4AF37]/80 shrink-0" />
                  <span className="font-sans text-xs tracking-[0.35em] text-[#BDB5A8] uppercase leading-none font-normal whitespace-nowrap">
                    Since 2002
                  </span>
                  <span aria-hidden="true" className="h-px flex-1 max-w-[36px] bg-[#D4AF37]/80 shrink-0" />
                </div>
              </div>
            </Link>
          </div>

          {/* Center: Brand Couture Selector (Desktop) */}
          <div className="hidden lg:flex items-center justify-center gap-6 text-[13px] tracking-[0.14em] uppercase font-medium">
            <Link
              href="/collections"
              className={`pb-0.5 border-b transition-colors duration-200 ${
                pathname !== '/category/bridal'
                  ? 'border-[#D4AF37] text-[#F5F1EA]'
                  : 'border-transparent text-[#BDB5A8] hover:text-[#D4AF37]'
              }`}
            >
              Couture
            </Link>
            <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
            <Link
              href="/category/bridal"
              className={`pb-0.5 border-b transition-colors duration-200 ${
                pathname === '/category/bridal'
                  ? 'border-[#D4AF37] text-[#F5F1EA]'
                  : 'border-transparent text-[#BDB5A8] hover:text-[#D4AF37]'
              }`}
            >
              Bridal Atelier
            </Link>
            <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
            <Link
              href="/#film"
              className="pb-0.5 border-b border-transparent text-[#BDB5A8] hover:text-[#D4AF37] hover:border-[#D4AF37] transition-colors duration-200"
            >
              Becoming Film
            </Link>
          </div>

          {/* Right: Search, Theme, Account, Wishlist, Shopping Bag */}
          <div className="flex items-center justify-end gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="w-10 h-10 grid place-items-center rounded-md text-[#F5F1EA] hover:text-[#D4AF37] hover:-translate-y-[1px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              aria-label="Search boutique"
              title="Search boutique"
              aria-expanded={searchOpen}
            >
              {searchOpen ? (
                <X className="w-[21px] h-[21px] stroke-[1.5]" />
              ) : (
                <Search className="w-[21px] h-[21px] stroke-[1.5]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleThemeToggle}
              className="hidden sm:grid w-10 h-10 place-items-center rounded-md text-[#F5F1EA] hover:text-[#D4AF37] hover:-translate-y-[1px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              aria-label={mountedTheme && theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={
                mountedTheme
                  ? `Theme: ${THEME_META[theme]?.label || THEME_META.light.label}`
                  : 'Toggle light / dark theme'
              }
            >
              {mountedTheme && theme === 'dark' ? (
                <Sun className="w-[21px] h-[21px] stroke-[1.5]" />
              ) : (
                <Moon className="w-[21px] h-[21px] stroke-[1.5]" />
              )}
            </button>

            <Link
              href={hydrated && isCustomerAuthenticated ? '/account' : '/auth'}
              className="relative hidden sm:grid w-10 h-10 place-items-center rounded-md text-[#F5F1EA] hover:text-[#D4AF37] hover:-translate-y-[1px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              title={hydrated && isCustomerAuthenticated ? 'My Account' : 'Sign In / Create Account'}
              aria-label={hydrated && isCustomerAuthenticated ? 'My Account' : 'Sign In'}
            >
              <User className="w-[21px] h-[21px] stroke-[1.5]" />
              {hydrated && isCustomerAuthenticated && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#D4AF37]" />
              )}
            </Link>

            <Link
              href="/wishlist"
              className="relative hidden sm:grid w-10 h-10 place-items-center rounded-md text-[#F5F1EA] hover:text-[#D4AF37] hover:-translate-y-[1px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              title="Wishlist"
              aria-label="Wishlist"
            >
              <Heart className="w-[21px] h-[21px] stroke-[1.5]" />
              {hydrated && wishlistItemsCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D4AF37] text-[#111111] text-xs font-semibold grid place-items-center leading-none">
                  {wishlistItemsCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative w-10 h-10 grid place-items-center rounded-md text-[#F5F1EA] hover:text-[#D4AF37] hover:-translate-y-[1px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              title="Shopping Bag"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-[21px] h-[21px] stroke-[1.5]" />
              {hydrated && (
                <span
                  className={`absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-xs font-semibold grid place-items-center leading-none transition-colors ${
                    cartItemsCount > 0
                      ? 'bg-[#C2185B] text-[#FFFFFF]'
                      : 'bg-[#232120] text-[#F5F1EA] border border-white/20'
                  }`}
                >
                  {cartItemsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden w-10 h-10 grid place-items-center rounded-md text-[#F5F1EA] hover:text-[#D4AF37] transition-colors ml-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              title="Open menu"
              aria-label="Open mobile navigation menu"
            >
              <Menu className="w-[22px] h-[22px] stroke-[1.6]" />
            </button>
          </div>
        </div>

        {/* Expandable Underline Search Strip */}
        {searchOpen && (
          <div className="border-t border-[rgba(212,175,55,0.2)] bg-[#0A0908] px-4 sm:px-8 lg:px-14 py-3.5 transition-all duration-200">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-2xl mx-auto flex items-center gap-3 border-b border-white/20 focus-within:border-[#D4AF37] pb-1.5 transition-colors duration-300"
            >
              <Search className="w-4 h-4 text-[#D4AF37] stroke-[1.6] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lehengas, sarees, kurtas, bridal edits..."
                className="flex-1 bg-transparent border-0 text-[15px] text-[#F5F1EA] placeholder:text-[#A9A195] focus:outline-none font-normal"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs tracking-[0.14em] uppercase text-[#BDB5A8] hover:text-[#FFFFFF]"
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="text-xs tracking-[0.16em] uppercase font-semibold text-[#D4AF37] hover:text-[#E6C766] pl-2 transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Row 2: Separate Horizontal Main Navigation Menu */}
        <nav
          aria-label="Primary"
          className="hidden lg:block border-t border-[rgba(212,175,55,0.16)] bg-[#0A0908]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-14 flex items-center justify-center gap-4 xl:gap-8">
            <Link
              href="/"
              onMouseEnter={() => setActiveDropdown(null)}
              className={navLinkStyle(isActivePath('home'))}
            >
              <span>Home</span>
              <span className={underlineStyle(isActivePath('home'))} />
            </Link>

            <Link
              href="/new-arrivals"
              onMouseEnter={() => setActiveDropdown(null)}
              className={navLinkStyle(isActivePath('new-arrivals'))}
            >
              <span>New Arrivals</span>
              <span className={underlineStyle(isActivePath('new-arrivals'))} />
            </Link>

            {/* Ethnic Wear + Subcategories Dropdown */}
            <div className="relative" onMouseEnter={() => setActiveDropdown('ethnic')}>
              <Link
                href="/category/lehengas"
                className={navLinkStyle(isActivePath('ethnic') || activeDropdown === 'ethnic')}
                aria-haspopup="true"
                aria-expanded={activeDropdown === 'ethnic'}
              >
                <span>Ethnic Wear</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-200 ${
                    activeDropdown === 'ethnic' ? 'rotate-180 text-[#B69A69]' : ''
                  }`}
                />
                <span className={underlineStyle(isActivePath('ethnic') || activeDropdown === 'ethnic')} />
              </Link>
            </div>

            {/* Western Wear + Subcategories Dropdown */}
            <div className="relative" onMouseEnter={() => setActiveDropdown('western')}>
              <Link
                href="/category/western-wear"
                className={navLinkStyle(isActivePath('western') || activeDropdown === 'western')}
                aria-haspopup="true"
                aria-expanded={activeDropdown === 'western'}
              >
                <span>Western Wear</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-200 ${
                    activeDropdown === 'western' ? 'rotate-180 text-[#B69A69]' : ''
                  }`}
                />
                <span className={underlineStyle(isActivePath('western') || activeDropdown === 'western')} />
              </Link>
            </div>

            {/* Collections Multi-Column Mega Menu Trigger */}
            <button
              type="button"
              onClick={() =>
                setActiveDropdown((prev) => (prev === 'collections' ? null : 'collections'))
              }
              onMouseEnter={() => setActiveDropdown('collections')}
              aria-haspopup="true"
              aria-expanded={activeDropdown === 'collections'}
              className={navLinkStyle(isActivePath('collections'))}
            >
              <span>Collections</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-200 ${
                  activeDropdown === 'collections' ? 'rotate-180 text-[#B69A69]' : ''
                }`}
              />
              <span className={underlineStyle(isActivePath('collections'))} />
            </button>

            <Link
              href="/festival"
              onMouseEnter={() => setActiveDropdown(null)}
              className={navLinkStyle(isActivePath('festival'))}
            >
              <span>Festival Special</span>
              <span className={underlineStyle(isActivePath('festival'))} />
            </Link>

            {/* Occasions Dropdown */}
            <div className="relative" onMouseEnter={() => setActiveDropdown('occasions')}>
              <Link
                href={occasions[0]?.slug ? `/occasion/${occasions[0].slug}` : '/collections'}
                className={navLinkStyle(isActivePath('occasions'))}
                aria-haspopup="true"
                aria-expanded={activeDropdown === 'occasions'}
              >
                <span>Occasions</span>
                {occasions.length > 0 && (
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${
                      activeDropdown === 'occasions' ? 'rotate-180 text-[#B69A69]' : ''
                    }`}
                  />
                )}
                <span className={underlineStyle(isActivePath('occasions'))} />
              </Link>
            </div>

            <Link
              href="/sale"
              onMouseEnter={() => setActiveDropdown(null)}
              className={navLinkStyle(isActivePath('sale'), true)}
            >
              <span>Sale</span>
              <span className={underlineStyle(isActivePath('sale'))} />
            </Link>

            <Link
              href="/about"
              onMouseEnter={() => setActiveDropdown(null)}
              className={navLinkStyle(isActivePath('about'))}
            >
              <span>About Us</span>
              <span className={underlineStyle(isActivePath('about'))} />
            </Link>

            <Link
              href="/contact"
              onMouseEnter={() => setActiveDropdown(null)}
              className={navLinkStyle(isActivePath('contact'))}
            >
              <span>Contact</span>
              <span className={underlineStyle(isActivePath('contact'))} />
            </Link>
          </div>
        </nav>

        {/* Subcategory Dropdown Panel (Ethnic Wear / Western Wear) */}
        <div
          role="region"
          aria-label="Category Submenu"
          className={`hidden lg:block absolute left-0 right-0 top-full bg-[#0A0908]/95 backdrop-blur-md border-b border-[rgba(212,175,55,0.25)] transition-all duration-250 ease-out ${
            activeDropdown === 'ethnic' || activeDropdown === 'western'
              ? 'opacity-100 visible translate-y-0 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.55)]'
              : 'opacity-0 invisible -translate-y-1.5 pointer-events-none'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-14 py-7 grid grid-cols-[1fr_220px] gap-10 items-start">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-8">
              {activeDropdownCategoryList.map((cat) => (
                <div key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="inline-block text-xs tracking-[0.2em] uppercase text-[#B69A69] font-medium mb-3 hover:text-[#FFFFFF] transition-colors"
                  >
                    {cat.name}
                  </Link>
                  {cat.subcategories && cat.subcategories.length > 0 ? (
                    <ul className="space-y-1.5 text-sm">
                      {cat.subcategories.map((sub) => (
                        <li key={sub.id}>
                          <Link
                            href={`/category/${cat.slug}?subcategory=${encodeURIComponent(sub.slug)}`}
                            className="text-[#F8F5EF]/75 hover:text-[#B69A69] transition-colors font-light"
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                      <li className="pt-1">
                        <Link
                          href={`/category/${cat.slug}`}
                          className="text-xs uppercase tracking-[0.16em] text-[#FFFFFF] underline underline-offset-4 hover:text-[#B69A69]"
                        >
                          Shop All {cat.name}
                        </Link>
                      </li>
                    </ul>
                  ) : (
                    <p className="text-xs text-[#F8F5EF]/60 font-light">
                      <Link href={`/category/${cat.slug}`} className="hover:text-[#B69A69] underline underline-offset-4">
                        Explore {cat.name}
                      </Link>
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="border-l border-[#2b2824] pl-8 space-y-2">
              <span className="text-xs tracking-[0.22em] uppercase text-[#B69A69] block">
                Muskan Heritage
              </span>
              <p className="font-serif text-lg text-[#FFFFFF] leading-snug">
                Handcrafted silhouettes woven with authentic zari &amp; fine silks.
              </p>
              <Link
                href="/collections"
                className="inline-block pt-2 text-xs uppercase tracking-[0.2em] text-[#F8F5EF] border-b border-[#B69A69] pb-0.5 hover:text-[#B69A69] transition-colors"
              >
                Explore All Edits
              </Link>
            </div>
          </div>
        </div>

        {/* Occasions Dropdown */}
        {occasions.length > 0 && (
          <div
            role="region"
            aria-label="Occasions Submenu"
            className={`hidden lg:block absolute left-0 right-0 top-full bg-[#0A0908]/95 backdrop-blur-md border-b border-[rgba(212,175,55,0.25)] transition-all duration-250 ease-out ${
              activeDropdown === 'occasions'
                ? 'opacity-100 visible translate-y-0 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.55)]'
                : 'opacity-0 invisible -translate-y-1.5 pointer-events-none'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-14 py-6 flex flex-wrap items-center justify-center gap-8">
              {occasions.map((occ) => (
                <Link
                  key={occ.id}
                  href={`/occasion/${occ.slug}`}
                  className="text-sm text-[#F8F5EF]/85 hover:text-[#B69A69] transition-colors tracking-wide"
                >
                  {occ.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Collections Multi-Column Mega Menu */}
        <div
          role="region"
          aria-label="Collections Mega Menu"
          onMouseLeave={() => setHoveredTile(null)}
          className={`hidden lg:block absolute left-0 right-0 top-full bg-[#0A0908]/95 backdrop-blur-md border-b border-[rgba(212,175,55,0.25)] transition-all duration-250 ease-out ${
            activeDropdown === 'collections'
              ? 'opacity-100 visible translate-y-0 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.65)]'
              : 'opacity-0 invisible -translate-y-1.5 pointer-events-none'
          }`}
        >
          <div className="max-w-7xl mx-auto grid grid-cols-[1.2fr_1fr_1fr_1.4fr] gap-10 px-4 sm:px-8 lg:px-14 py-8 items-start">
            {/* Column 1: Categories & Top Subcategories */}
            <div>
              <h4 className="text-xs tracking-[0.22em] uppercase text-[#B69A69] font-medium mb-3.5">
                Categories
              </h4>
              <div className="space-y-2 text-sm">
                {categories.slice(0, 6).map((cat, idx) => (
                  <div key={cat.id}>
                    <Link
                      href={`/category/${cat.slug}`}
                      onMouseEnter={() => setHoveredTile(idx % 3)}
                      className="text-[#F8F5EF] hover:text-[#B69A69] transition-colors font-normal"
                    >
                      {cat.name}
                    </Link>
                    {cat.subcategories && cat.subcategories.length > 0 && (
                      <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 mt-0.5">
                        {cat.subcategories.slice(0, 3).map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/category/${cat.slug}?subcategory=${encodeURIComponent(sub.slug)}`}
                            className="text-xs text-[#F8F5EF]/55 hover:text-[#B69A69] transition-colors"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <Link
                  href="/collections"
                  onMouseEnter={() => setHoveredTile(0)}
                  className="inline-block pt-1 text-xs uppercase tracking-[0.18em] text-[#FFFFFF] underline underline-offset-4 hover:text-[#B69A69]"
                >
                  View All Collections
                </Link>
              </div>
            </div>

            {/* Column 2: Festival Specials */}
            <div>
              <h4 className="text-xs tracking-[0.22em] uppercase text-[#B69A69] font-medium mb-3.5">
                Festival Edits
              </h4>
              <div className="space-y-2 text-sm">
                {festivals.slice(0, 6).map((fest, idx) => (
                  <Link
                    key={fest.id}
                    href={`/festival/${fest.slug}`}
                    onMouseEnter={() => setHoveredTile((idx + 1) % 3)}
                    className="block text-[#F8F5EF]/80 hover:text-[#B69A69] transition-colors font-light"
                  >
                    {fest.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 3: Occasions */}
            <div>
              <h4 className="text-xs tracking-[0.22em] uppercase text-[#B69A69] font-medium mb-3.5">
                Occasions
              </h4>
              <div className="space-y-2 text-sm">
                {occasions.slice(0, 6).map((occ, idx) => (
                  <Link
                    key={occ.id}
                    href={`/occasion/${occ.slug}`}
                    onMouseEnter={() => setHoveredTile((idx + 2) % 3)}
                    className="block text-[#F8F5EF]/80 hover:text-[#B69A69] transition-colors font-light"
                  >
                    {occ.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 4: 3 Editorial Portrait Tiles */}
            <div className="grid grid-cols-3 gap-3 w-full">
              {megaTiles.map((tile, idx) => {
                const isAnyHovered = hoveredTile !== null;
                const isActive = hoveredTile === idx;
                return (
                  <Link
                    key={idx}
                    href={tile.href}
                    onMouseEnter={() => setHoveredTile(idx)}
                    className={`relative aspect-[3/4] overflow-hidden bg-[#1e1c18] border border-[#2b2824] transition-all duration-300 block group ${
                      isAnyHovered && !isActive ? 'saturate-[0.65] brightness-90' : ''
                    } ${isActive ? '-translate-y-1 border-[#B69A69]' : ''}`}
                  >
                    <Image
                      src={tile.image}
                      alt={tile.label}
                      fill
                      unoptimized={(tile.image || '').startsWith('/uploads')}
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      sizes="180px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-2 right-2 text-center text-[#FFFFFF] text-xs tracking-[0.2em] uppercase">
                      {tile.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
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
