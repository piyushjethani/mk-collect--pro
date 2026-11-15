'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Search, Heart, ShoppingBag, User, Menu, ChevronDown, X } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import MobileDrawer from './MobileDrawer';

export default function Header({ categories = [], festivals = [], occasions = [] }) {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const cartItemsCount = useCartStore((state) => state.getTotalItems());
  const openCart = useCartStore((state) => state.openCart);
  const wishlistItemsCount = useWishlistStore((state) => state.getTotalItems());

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-rose-light/60 transition-shadow duration-300 ${
          isScrolled ? 'shadow-md shadow-rose-gold/10' : ''
        }`}
      >
        {/* Main Header Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Left: Mobile Menu Trigger */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileDrawerOpen(true)}
                className="p-2 -ml-2 text-deep-rose hover:text-burgundy focus:outline-none"
                aria-label="Open navigation menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="relative w-12 h-12 sm:w-14 sm:h-14">
                  <Image
                    src="/logo/logo.png"
                    alt="Muskan Collection"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
                <div className="flex flex-col text-left">
                  <span className="font-serif text-lg sm:text-2xl font-bold tracking-wider text-burgundy group-hover:text-deep-rose transition-colors leading-none">
                    MUSKAN
                  </span>
                  <span className="text-[10px] sm:text-xs tracking-[0.25em] text-deep-rose/80 font-medium">
                    COLLECTION
                  </span>
                </div>
              </Link>
            </div>

            {/* Center: Search Bar (Desktop & Tablet) */}
            <div className="hidden md:flex flex-1 max-w-lg mx-6">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  placeholder="Search for lehenga, saree, kurtis..."
                  className="w-full pl-11 pr-10 py-2.5 rounded-full text-xs sm:text-sm bg-blush/40 border border-rose-light focus:border-burgundy focus:bg-white focus:outline-none text-ink placeholder:text-deep-rose/50 transition-all duration-200"
                />
                <Search className="w-4 h-4 text-deep-rose/70 absolute left-4 top-1/2 -translate-y-1/2" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-deep-rose/50 hover:text-burgundy"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </form>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-3 sm:gap-5">
              {/* Wishlist Link */}
              <Link
                href="/wishlist"
                className="relative p-2 text-deep-rose hover:text-burgundy transition-colors"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5 sm:w-6 sm:h-6" />
                {wishlistItemsCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-burgundy text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistItemsCount}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                onClick={openCart}
                className="relative p-2 text-deep-rose hover:text-burgundy transition-colors"
                aria-label="Shopping Cart"
              >
                <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
                {cartItemsCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-champagne text-ink text-[10px] font-bold flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </button>

              {/* Admin Login Link */}
              <Link
                href="/admin/login"
                className="p-2 text-deep-rose hover:text-burgundy transition-colors"
                title="Admin Portal"
                aria-label="Admin Portal"
              >
                <User className="w-5 h-5 sm:w-6 sm:h-6" />
              </Link>
            </div>
          </div>

          {/* Mobile Search Row (Mobile View Only) */}
          <div className="pb-3 md:hidden">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for lehenga, saree, kurtis..."
                className="w-full pl-10 pr-9 py-2 rounded-full text-xs bg-blush/40 border border-rose-light focus:border-burgundy focus:bg-white focus:outline-none text-ink placeholder:text-deep-rose/50"
              />
              <Search className="w-3.5 h-3.5 text-deep-rose/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-deep-rose/50"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Second Row: Desktop Navigation Menu */}
        <nav className="hidden lg:block border-t border-rose-light/50 bg-white">
          <div className="max-w-7xl mx-auto px-8">
            <ul className="flex items-center justify-center gap-7 h-11 text-xs tracking-wider uppercase font-medium text-ink">
              <li>
                <Link href="/" className="hover:text-burgundy transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/new-arrivals" className="hover:text-burgundy transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/category/lehengas" className="hover:text-burgundy transition-colors">
                  Ethnic Wear
                </Link>
              </li>
              <li>
                <Link href="/category/western-wear" className="hover:text-burgundy transition-colors">
                  Western Wear
                </Link>
              </li>

              {/* Collections Dropdown */}
              <li className="relative group">
                <button className="flex items-center gap-1 hover:text-burgundy transition-colors py-2 focus:outline-none">
                  <span>Collections</span>
                  <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180" />
                </button>
                <div className="absolute left-0 top-full hidden group-hover:block w-56 p-2 bg-white rounded-lg shadow-xl border border-rose-light z-50">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/category/${cat.slug}`}
                      className="block px-3 py-2 text-xs normal-case font-normal text-ink/80 hover:bg-blush hover:text-burgundy rounded transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </li>

              {/* Festival Special Dropdown (Dynamic from DB) */}
              <li className="relative group">
                <button className="flex items-center gap-1 text-burgundy hover:text-deep-rose transition-colors py-2 focus:outline-none font-semibold">
                  <span>Festival Special</span>
                  <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180" />
                </button>
                <div className="absolute left-0 top-full hidden group-hover:block w-56 p-2 bg-white rounded-lg shadow-xl border border-rose-light z-50">
                  {festivals.map((fest) => (
                    <Link
                      key={fest.id}
                      href={`/festival/${fest.slug}`}
                      className="block px-3 py-2 text-xs normal-case font-normal text-ink/80 hover:bg-blush hover:text-burgundy rounded transition-colors"
                    >
                      {fest.name}
                    </Link>
                  ))}
                </div>
              </li>

              {/* Occasion Wear Dropdown (Dynamic from DB) */}
              <li className="relative group">
                <button className="flex items-center gap-1 hover:text-burgundy transition-colors py-2 focus:outline-none">
                  <span>Occasion Wear</span>
                  <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180" />
                </button>
                <div className="absolute left-0 top-full hidden group-hover:block w-56 p-2 bg-white rounded-lg shadow-xl border border-rose-light z-50">
                  {occasions.map((occ) => (
                    <Link
                      key={occ.id}
                      href={`/occasion/${occ.slug}`}
                      className="block px-3 py-2 text-xs normal-case font-normal text-ink/80 hover:bg-blush hover:text-burgundy rounded transition-colors"
                    >
                      {occ.name}
                    </Link>
                  ))}
                </div>
              </li>

              <li>
                <Link href="/sale" className="text-burgundy font-bold hover:text-deep-rose transition-colors">
                  Sale
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-burgundy transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-burgundy transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {/* Mobile Side Drawer */}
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
