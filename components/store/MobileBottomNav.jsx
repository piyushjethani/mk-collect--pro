'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Sparkles, LayoutGrid, Heart, User } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const wishlistCount = useWishlistStore((state) => state.getTotalItems());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const navItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Shop', href: '/new-arrivals', icon: Sparkles },
    { label: 'Collections', href: '/collections', icon: LayoutGrid },
    { label: 'Wishlist', href: '/wishlist', icon: Heart, count: wishlistCount },
    { label: 'Account', href: '/account', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#fbf9f6]/95 backdrop-blur-md border-t border-[#ddd5c9] lg:hidden">
      <nav className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center relative py-1 px-3 transition-colors ${
                isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[1.9px]' : 'stroke-[1.35px]'}`} />
                {hydrated && item.count > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#b08d4f] text-white text-xs font-normal w-4 h-4 rounded-full flex items-center justify-center">
                    {item.count}
                  </span>
                )}
              </div>
              <span className="text-xs uppercase tracking-[0.14em] mt-1 font-normal">
                {item.label}
              </span>
              {isActive && (
                <div className="absolute top-0 w-7 h-[1.5px] bg-[#b08d4f]" />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
