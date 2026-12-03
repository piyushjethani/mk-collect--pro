'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronRight,
  Heart,
  Landmark,
  LogOut,
  MapPin,
  Package,
  Settings,
  User,
} from 'lucide-react';
import { useCustomerStore } from '@/store/customerStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { resolveMediaUrl } from '@/components/account/accountUtils';
import ProfileSection from '@/components/account/ProfileSection';
import OrdersSection from '@/components/account/OrdersSection';
import AddressesSection from '@/components/account/AddressesSection';
import WishlistSection from '@/components/account/WishlistSection';
import RefundAccountSection from '@/components/account/RefundAccountSection';
import SettingsSection from '@/components/account/SettingsSection';
import { toast } from 'sonner';

const NAV_ITEMS = [
  { id: 'profile', label: 'Profile Info', icon: User },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'refund', label: 'Refund Account', icon: Landmark },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function AccountDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState(
    NAV_ITEMS.some((i) => i.id === tabParam) ? tabParam : 'profile'
  );

  const customer = useCustomerStore((state) => state.customer);
  const isAuthenticated = useCustomerStore((state) => state.isAuthenticated);
  const initialized = useCustomerStore((state) => state.initialized);
  const hydrateSession = useCustomerStore((state) => state.hydrateSession);
  const updateCustomerState = useCustomerStore((state) => state.updateCustomerState);
  const setOrders = useCustomerStore((state) => state.setOrders);
  const logout = useCustomerStore((state) => state.logout);
  const wishlistCount = useWishlistStore((state) => state.items.length);

  useEffect(() => {
    if (tabParam && NAV_ITEMS.some((i) => i.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  useEffect(() => {
    if (!initialized) {
      hydrateSession();
    } else if (!isAuthenticated) {
      router.replace('/auth?redirect=/account');
    }
  }, [initialized, isAuthenticated, hydrateSession, router]);

  const selectTab = (id) => {
    setActiveTab(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', id);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    router.push('/');
  };

  // Loading Skeleton while hydrating auth
  if (!initialized || !isAuthenticated || !customer) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[var(--bg2)] py-10 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="h-10 w-56 rounded-lg bg-[var(--line)]/60 animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-3 h-80 rounded-xl bg-[var(--surface)] border border-[var(--line)] animate-pulse" />
            <div className="lg:col-span-9 h-96 rounded-xl bg-[var(--surface)] border border-[var(--line)] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const avatarSrc = resolveMediaUrl(customer.profilePhoto);
  const initials = (customer.name || 'MC')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[var(--bg2)] py-8 sm:py-12 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="mb-7 sm:mb-9">
          <span className="text-xs uppercase tracking-[0.24em] text-[#B69A69] font-medium">
            Muskan Collection Member
          </span>
          <h1 className="font-serif text-[clamp(30px,4vw,42px)] font-normal text-[var(--ink)] leading-tight mt-1">
            My Profile
          </h1>
          <p className="text-xs text-[var(--mute)] mt-1">
            Welcome back, <span className="text-[var(--ink)] font-medium">{customer.name}</span> · +91{' '}
            {customer.phone}
          </p>
        </div>

        {/* Mobile Horizontal Tabs */}
        <div className="lg:hidden mb-6 -mx-4 px-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 min-w-max pb-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectTab(id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border text-xs font-medium transition-all ${
                    active
                      ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)] shadow-sm'
                      : 'bg-[var(--surface)] text-[var(--ink)]/80 border-[var(--line)] hover:border-[var(--ink)]/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                  {id === 'wishlist' && wishlistCount > 0 && (
                    <span
                      className={`ml-0.5 text-xs px-1.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-[#F3EFE8] text-[#111111]'
                      }`}
                    >
                      {wishlistCount}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-rose-200 bg-[var(--surface)] text-xs font-medium text-rose-700"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Desktop Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-32 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[0_1px_3px_rgba(17,17,17,0.03)] space-y-4">
            {/* Compact Patron Summary */}
            <div className="flex items-center gap-3 p-2.5 pb-4 border-b border-[var(--line)]">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-[var(--line)] bg-[#F3EFE8] flex items-center justify-center text-sm font-serif text-[#111111] shrink-0">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={customer.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--ink)] truncate">{customer.name}</p>
                <p className="text-xs text-[var(--mute)] truncate">
                  {customer.email || `+91 ${customer.phone}`}
                </p>
              </div>
            </div>

            <nav className="space-y-1">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectTab(id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                      active
                        ? 'bg-[var(--btn)] text-[var(--btnink)] shadow-sm'
                        : 'text-[var(--ink)]/80 hover:bg-[var(--bg2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {id === 'wishlist' && wishlistCount > 0 && (
                        <span
                          className={`text-xs px-1.5 py-0.5 rounded-full ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-[#F3EFE8] text-[#111111]'
                          }`}
                        >
                          {wishlistCount}
                        </span>
                      )}
                      <ChevronRight
                        className={`w-3.5 h-3.5 transition-opacity ${
                          active ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}

              <div className="pt-2 mt-2 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Right Content Area */}
          <main className="lg:col-span-9 min-w-0">
            {activeTab === 'profile' && (
              <ProfileSection
                customer={customer}
                onCustomerUpdated={(updated) => updateCustomerState(updated)}
              />
            )}

            {activeTab === 'orders' && (
              <OrdersSection
                customer={customer}
                onOrdersSynced={(list) => setOrders(list)}
              />
            )}

            {activeTab === 'addresses' && (
              <AddressesSection
                customer={customer}
                onDefaultAddressSync={() => hydrateSession()}
              />
            )}

            {activeTab === 'wishlist' && <WishlistSection />}

            {activeTab === 'refund' && <RefundAccountSection />}

            {activeTab === 'settings' && (
              <SettingsSection
                customer={customer}
                onCustomerUpdated={(updated) => updateCustomerState(updated)}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function CustomerAccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] dark:bg-[var(--bg2)] py-12 px-4 sm:px-8">
          <div className="max-w-6xl mx-auto h-96 rounded-xl bg-[var(--surface)] border border-[var(--line)] animate-pulse" />
        </div>
      }
    >
      <AccountDashboardContent />
    </Suspense>
  );
}
