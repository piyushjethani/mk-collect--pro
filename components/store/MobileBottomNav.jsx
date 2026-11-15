'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Sparkles, LayoutGrid, Heart, User } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const wishlistCount = useWishlistStore((state) => state.getTotalItems());

  const navItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Shop', href: '/new-arrivals', icon: Sparkles },
    { label: 'Categories', href: '/collections', icon: LayoutGrid },
    { label: 'Wishlist', href: '/wishlist', icon: Heart, count: wishlistCount },
    { label: 'Account', href: '/admin/login', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-rose-light/70 shadow-lg lg:hidden">
      <nav className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center relative py-1 px-3 transition-colors ${
                isActive ? 'text-burgundy' : 'text-ink/60 hover:text-burgundy'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
                {item.count > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-burgundy text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {item.count}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-1 tracking-tight ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute top-0 w-8 h-[2px] bg-burgundy rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
