'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Boxes,
  Layers,
  Image as ImageIcon,
  ShoppingCart,
  Users,
  MessageSquare,
  Tag,
  Flag,
  Video,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
  Shield,
  Sparkles,
  Star,
  Award,
  Film,
  Sun,
  Moon,
  FileText,
} from 'lucide-react';
import { logout } from '@/services/auth.service';
import { useThemeStore, THEME_META } from '@/store/themeStore';
import { toast } from 'sonner';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/dashboard/products', icon: Package },
  { label: 'Inventory', href: '/admin/dashboard/inventory', icon: Boxes },
  { label: 'Categories', href: '/admin/dashboard/categories', icon: Layers },
  { label: 'Media Library', href: '/admin/dashboard/media', icon: ImageIcon },
  { label: 'Orders', href: '/admin/dashboard/orders', icon: ShoppingCart },
  { label: 'Customers', href: '/admin/dashboard/customers', icon: Users },
  { label: 'Enquiries', href: '/admin/dashboard/enquiries', icon: MessageSquare },
  { label: 'Coupons', href: '/admin/dashboard/coupons', icon: Tag },
  { label: 'Festivals & Occasions', href: '/admin/dashboard/festivals', icon: Sparkles },
  { label: 'Banners', href: '/admin/dashboard/banners', icon: Flag },
  { label: 'In MC (Icons)', href: '/admin/dashboard/celebrity-looks', icon: Award },
  { label: 'Upcoming Video', href: '/admin/dashboard/upcoming', icon: Film },
  { label: 'Videos', href: '/admin/dashboard/videos', icon: Video },
  { label: 'Reviews', href: '/admin/dashboard/reviews', icon: Star },
  { label: 'GST Invoices', href: '/admin/dashboard/invoice-settings', icon: FileText },
  { label: 'Settings', href: '/admin/dashboard/settings', icon: Settings },
];

export default function AdminDashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const theme = useThemeStore((state) => state.theme);
  const mountedTheme = useThemeStore((state) => state.mounted);
  const initTheme = useThemeStore((state) => state.initTheme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  const handleThemeToggle = () => {
    const nextTheme = toggleTheme();
    toast.success(`Theme: ${THEME_META[nextTheme]?.label || nextTheme}`);
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      router.push('/admin/login');
    } catch (err) {
      console.error('Logout error:', err);
      router.push('/admin/login');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-body)] flex flex-col lg:flex-row transition-colors duration-300">
      {/* Mobile Top Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[var(--surface)] border-b border-[var(--border)] sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="relative w-8 h-8 rounded-full bg-[#0A0908] border border-[#D4AF37] overflow-hidden shrink-0">
              <Image src="/logo/brand-emblem.jpg" alt="Logo" fill className="object-contain" />
            </div>
            <span className="font-serif font-bold text-sm text-[var(--text-primary)]">MC ADMIN</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleThemeToggle}
            aria-label={mountedTheme && theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={mountedTheme && theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-9 h-9 grid place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-primary)] hover:border-[var(--gold)] transition-colors"
          >
            {mountedTheme && theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[var(--gold-text)]" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--text-secondary)]" />
            )}
          </button>

          <Link
            href="/"
            target="_blank"
            className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium flex items-center gap-1 px-2 py-1"
          >
            <span>Store</span>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
          </Link>
        </div>
      </header>

      {/* Sidebar Overlay (Mobile) */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar (Desktop + Mobile Drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-rose-light flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header: Logo & Branding */}
        <div className="p-5 border-b border-rose-light/70 flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-full bg-[#070707] border border-[#B69A69]/75 overflow-hidden flex-shrink-0">
              <Image
                src="/logo/brand-emblem.jpg"
                alt="Muskan Collection"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-serif text-base font-bold text-[var(--text-primary)] tracking-wider leading-none">
                MUSKAN
              </span>
              <span className="text-xs tracking-[0.16em] text-[var(--text-muted)] font-medium mt-0.5">
                COLLECTION
              </span>
            </div>
          </Link>

          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/admin/dashboard'
                ? pathname === '/admin/dashboard'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[var(--btn)] text-[var(--btnink)] font-semibold shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-[var(--gold)]' : 'text-[var(--text-secondary)]'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-[var(--gold)]" />}
              </Link>
            );
          })}
        </nav>

        {/* User Pill & Logout Footer */}
        <div className="p-4 border-t border-[var(--line)] bg-[var(--bg2)]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[var(--btn)] text-[var(--btnink)] flex items-center justify-center font-serif text-xs font-bold shadow-sm">
                PJ
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)] leading-none">
                  Piyush Jethani
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Shield className="w-3 h-3 text-[var(--gold)]" />
                  <span className="text-xs text-[var(--text-muted)] font-semibold uppercase tracking-wider">
                    Super Admin
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-[var(--line)]">
            <Link
              href="/"
              target="_blank"
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] border border-[var(--line)] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              <span>Store</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-500/15 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto min-h-screen">
        {/* Desktop Topbar */}
        <div className="hidden lg:flex items-center justify-between px-8 py-4 bg-[var(--surface)] border-b border-[var(--line)] shadow-sm sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-medium">
            <Link href="/admin/dashboard" className="hover:text-[var(--text-primary)]">
              Muskan Admin
            </Link>
            <span className="text-[var(--text-secondary)]">/</span>
            <span className="text-[var(--text-primary)] font-semibold capitalize">
              {pathname.split('/')[3] || 'Dashboard Overview'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleThemeToggle}
              aria-label={mountedTheme && theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={mountedTheme && theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] bg-[var(--surface-raised)] hover:bg-[var(--surface-hover)] px-3.5 py-1.5 rounded-full border border-[var(--border)] hover:border-[var(--gold)] transition-colors"
            >
              {mountedTheme && theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[var(--gold-text)]" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] bg-[var(--surface-raised)] hover:bg-[var(--surface-hover)] px-3.5 py-1.5 rounded-full border border-[var(--border)] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              <span>Preview Live Storefront</span>
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              Logout
            </button>
          </div>
        </div>

        {/* Page Content Container */}
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}