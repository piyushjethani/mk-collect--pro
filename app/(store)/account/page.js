'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Loader2, LogOut } from 'lucide-react';
import { useCustomerStore } from '@/store/customerStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

const ORDER_MILESTONES = ['Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];

const getMilestoneStepIndex = (order) => {
  const statusStr = String(order.shipmentStatus || order.status || '').toUpperCase();
  if (statusStr.includes('DELIVERED')) return 4;
  if (statusStr.includes('OUT_FOR_DELIVERY') || statusStr.includes('OUT FOR DELIVERY')) return 3;
  if (statusStr.includes('SHIPPED') || statusStr.includes('IN_TRANSIT') || statusStr.includes('PICKED_UP')) return 2;
  if (statusStr.includes('PACKED') || statusStr.includes('MANIFESTED') || statusStr.includes('CONFIRMED')) return 1;
  return 0;
};

const formatOrderStatusLabel = (order) => {
  const raw = order.shipmentStatus || order.status || 'Placed';
  const clean = String(raw).replace(/_/g, ' ').toLowerCase();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
};

export default function CustomerAccountPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('orders');
  const customer = useCustomerStore((state) => state.customer);
  const orders = useCustomerStore((state) => state.orders);
  const isAuthenticated = useCustomerStore((state) => state.isAuthenticated);
  const initialized = useCustomerStore((state) => state.initialized);
  const hydrateSession = useCustomerStore((state) => state.hydrateSession);
  const logout = useCustomerStore((state) => state.logout);
  const wishlistItems = useWishlistStore((state) => state.items);

  useEffect(() => {
    if (!initialized) {
      hydrateSession();
    } else if (!isAuthenticated) {
      router.replace('/auth?redirect=/account');
    }
  }, [initialized, isAuthenticated, hydrateSession, router]);

  const handleSignOut = async () => {
    await logout();
    toast.success('Signed out successfully');
    router.push('/');
  };

  if (!initialized || !isAuthenticated || !customer) {
    return (
      <div className="min-h-[70vh] bg-[var(--bg2)] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--ink)]" />
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg2)] min-h-screen py-10 sm:py-14 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="font-serif text-[clamp(32px,4vw,42px)] font-normal text-[var(--ink)] leading-none">
              My account
            </h1>
            <p className="text-xs text-[var(--mute)] font-light mt-2">
              {customer.name || 'Patron'} · +91 {customer.phone}
              {customer.email ? ` · ${customer.email}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="self-start sm:self-auto px-4 py-2 border border-[var(--ink)]/55 bg-[var(--surface)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] text-[var(--ink)] text-xs flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>

        {/* Account Navigation Tabs Matching Wireframe Reference */}
        <div className="flex flex-wrap items-center gap-2 mb-7">
          {[
            { id: 'orders', label: 'Orders' },
            { id: 'addresses', label: 'Addresses' },
            { id: 'wishlist', label: 'Wishlist' },
            { id: 'profile', label: 'Profile' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 border text-xs transition-colors ${
                activeTab === tab.id
                  ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)]'
                  : 'bg-transparent text-[var(--mute)] border-[var(--ink)]/55 hover:text-[var(--ink)] hover:border-[var(--ink)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {orders.length === 0 ? (
              <div className="border border-[var(--ink)]/65 bg-[var(--surface)] p-10 text-center space-y-4">
                <p className="text-sm text-[var(--mute)] font-light">
                  You have not placed any orders with this account yet.
                </p>
                <Link href="/new-arrivals" className="atelier-btn">
                  Explore New Arrivals
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const currentStep = getMilestoneStepIndex(order);
                const statusLabel = formatOrderStatusLabel(order);

                return (
                  <div
                    key={order.id}
                    className="border border-[var(--ink)]/65 bg-[var(--surface)] p-5 sm:p-7 space-y-6"
                  >
                    {/* Order ID & Status Pill */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-sm font-medium text-[var(--ink)]">
                          Order #{order.orderNumber}
                        </span>
                        <span className="block sm:inline sm:ml-3 text-xs text-[var(--mute)] font-light">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}{' '}
                          · Total {formatINR(order.total)}
                        </span>
                      </div>

                      <span className="px-4 py-1.5 bg-[var(--btn)] text-[var(--btnink)] text-xs">
                        {statusLabel}
                      </span>
                    </div>

                    {/* 5-Stage Horizontal Dot Progress Tracker */}
                    <div className="grid grid-cols-5 gap-2 py-2 text-center">
                      {ORDER_MILESTONES.map((stepLabel, idx) => {
                        const completed = idx <= currentStep;
                        return (
                          <div key={stepLabel} className="flex flex-col items-center gap-2">
                            <span
                              className={`w-3.5 h-3.5 rounded-full border transition-colors ${
                                completed
                                  ? 'bg-[var(--btn)] border-[var(--btn)]'
                                  : 'bg-transparent border-[var(--ink)]/70'
                              }`}
                            />
                            <span className="text-[11px] sm:text-xs text-[var(--mute)] font-light leading-tight">
                              {stepLabel}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Order Item Rows */}
                    <div className="space-y-3 pt-1">
                      {(order.items || []).map((item, idx) => {
                        const itemImg = item.variant?.product?.images?.[0]?.url || item.image;
                        const itemTitle = item.variant?.product?.name || item.title || 'Couture Silhouette';
                        const sizeName = item.variant?.size?.name || item.sizeName;
                        const unitPrice = item.unitPrice ?? item.price ?? order.total;

                        return (
                          <div key={item.id || idx} className="flex items-center gap-4">
                            <div className="relative w-16 h-16 bg-[var(--line)] shrink-0 overflow-hidden">
                              {itemImg ? (
                                <Image
                                  src={itemImg}
                                  alt={itemTitle}
                                  fill
                                  unoptimized={String(itemImg).startsWith('/uploads')}
                                  className="object-cover object-top"
                                  sizes="64px"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[10px] text-[var(--mute)]">
                                  Img
                                </div>
                              )}
                            </div>

                            <div className="text-xs sm:text-sm text-[var(--ink)] font-light">
                              <span>{itemTitle}</span>
                              {sizeName && <span className="text-[var(--mute)]"> · {sizeName}</span>}
                              {item.quantity > 1 && <span className="text-[var(--mute)]"> × {item.quantity}</span>}
                              <span className="text-[var(--mute)]"> · </span>
                              <span className="text-[var(--ink)] font-normal">{formatINR(unitPrice)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Actions Row */}
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <Link
                        href={`/track-order?orderNumber=${encodeURIComponent(
                          order.orderNumber
                        )}&phone=${encodeURIComponent(customer.phone)}`}
                        className="px-5 py-2.5 border border-[var(--ink)]/65 bg-transparent hover:bg-[var(--btn)] hover:text-[var(--btnink)] cap text-[10.5px] text-[var(--ink)] transition-colors"
                      >
                        Track shipment
                      </Link>
                      <Link
                        href="/return-policy"
                        className="px-5 py-2.5 border border-[var(--ink)]/65 bg-transparent hover:bg-[var(--btn)] hover:text-[var(--btnink)] cap text-[10.5px] text-[var(--ink)] transition-colors"
                      >
                        Return / exchange
                      </Link>
                      {order.awbCode && (
                        <span className="text-xs text-[var(--mute)] font-light sm:ml-auto">
                          {order.courier || 'Courier'} · AWB:{' '}
                          <strong className="font-mono font-normal text-[var(--ink)]">
                            {order.awbCode}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: Addresses */}
        {activeTab === 'addresses' && (
          <div className="border border-[var(--ink)]/65 bg-[var(--surface)] p-6 sm:p-8 space-y-3">
            <h2 className="font-serif text-xl font-normal text-[var(--ink)]">
              Saved delivery address
            </h2>
            {customer.address ? (
              <div className="text-sm text-[var(--mute)] font-light space-y-1">
                <p className="text-[var(--ink)] font-normal">{customer.name}</p>
                <p>{customer.address}</p>
                <p>
                  {customer.city}, {customer.state} — {customer.pincode}
                </p>
                <p>Mobile: +91 {customer.phone}</p>
              </div>
            ) : (
              <p className="text-sm text-[var(--mute)] font-light">
                Your delivery address will be saved automatically on your first order.
              </p>
            )}
          </div>
        )}

        {/* Tab 3: Wishlist */}
        {activeTab === 'wishlist' && (
          <div className="border border-[var(--ink)]/65 bg-[var(--surface)] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-normal text-[var(--ink)]">
                Saved wishlist ({wishlistItems.length})
              </h2>
              <Link
                href="/wishlist"
                className="cap text-[10.5px] text-[var(--ink)] underline underline-offset-4"
              >
                Open Wishlist Page
              </Link>
            </div>
            {wishlistItems.length === 0 ? (
              <p className="text-sm text-[var(--mute)] font-light">
                Your wishlist is empty. Save pieces while browsing collections.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {wishlistItems.map((item) => (
                  <Link
                    key={item.id}
                    href={`/product/${item.slug}`}
                    className="flex items-center gap-3.5 p-3 border border-[var(--line)] hover:border-[var(--ink)] transition-colors"
                  >
                    <div className="relative w-14 h-16 bg-[var(--line)] shrink-0 overflow-hidden">
                      <Image
                        src={item.images?.[0]?.url || item.image || '/logo/logo.png'}
                        alt={item.name}
                        fill
                        className="object-cover object-top"
                        sizes="56px"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-[var(--ink)] truncate">{item.name}</p>
                      <p className="text-xs text-[var(--mute)] mt-0.5">
                        {formatINR(item.basePrice)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Profile */}
        {activeTab === 'profile' && (
          <div className="border border-[var(--ink)]/65 bg-[var(--surface)] p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-xl font-normal text-[var(--ink)]">
              Patron profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="block text-xs text-[var(--mute)] mb-1">Full name</span>
                <p className="text-[var(--ink)]">{customer.name}</p>
              </div>
              <div>
                <span className="block text-xs text-[var(--mute)] mb-1">Mobile number</span>
                <p className="text-[var(--ink)]">+91 {customer.phone}</p>
              </div>
              <div>
                <span className="block text-xs text-[var(--mute)] mb-1">Email address</span>
                <p className="text-[var(--ink)]">{customer.email || 'Not added'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
