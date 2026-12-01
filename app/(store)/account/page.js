'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Package,
  MapPin,
  LogOut,
  Truck,
  Loader2,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';
import { useCustomerStore } from '@/store/customerStore';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

export default function CustomerAccountPage() {
  const router = useRouter();
  const customer = useCustomerStore((state) => state.customer);
  const orders = useCustomerStore((state) => state.orders);
  const isAuthenticated = useCustomerStore((state) => state.isAuthenticated);
  const initialized = useCustomerStore((state) => state.initialized);
  const hydrateSession = useCustomerStore((state) => state.hydrateSession);
  const logout = useCustomerStore((state) => state.logout);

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
      <div className="min-h-[70vh] bg-[#fbf9f6] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#1a1816]" />
      </div>
    );
  }

  return (
    <div className="bg-[#fbf9f6] min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#ddd5c9] mb-8">
          <div>
            <span className="cap text-[#b08d4f] block mb-1">Patron Account</span>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1a1816]">
              Welcome, {customer.name || 'Guest'}
            </h1>
            <p className="text-xs text-[#6f6a63] font-light mt-1">
              +91 {customer.phone} {customer.email ? `· ${customer.email}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/cart" className="atelier-btn py-2.5 px-5">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>View Bag</span>
            </Link>
            <button
              onClick={handleSignOut}
              className="px-4 py-2.5 border border-[#ddd5c9] hover:border-[#1a1816] text-[#1a1816] cap text-[10px] flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Profile & Address Card (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#ddd5c9] p-6 space-y-4">
              <h2 className="font-serif text-lg font-normal text-[#1a1816] border-b border-[#ddd5c9] pb-2.5 flex items-center gap-2">
                <User className="w-4 h-4 stroke-[1.4]" /> Profile Details
              </h2>
              <div className="text-xs text-[#6f6a63] font-light space-y-1.5">
                <p className="text-[#1a1816] font-normal">{customer.name}</p>
                <p>Mobile: +91 {customer.phone}</p>
                {customer.email && <p>Email: {customer.email}</p>}
              </div>
            </div>

            <div className="bg-white border border-[#ddd5c9] p-6 space-y-3">
              <h2 className="font-serif text-lg font-normal text-[#1a1816] border-b border-[#ddd5c9] pb-2.5 flex items-center gap-2">
                <MapPin className="w-4 h-4 stroke-[1.4]" /> Saved Delivery Address
              </h2>
              {customer.address ? (
                <div className="text-xs text-[#6f6a63] font-light space-y-1">
                  <p>{customer.address}</p>
                  <p>
                    {customer.city}, {customer.state} - {customer.pincode}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#6f6a63] font-light">
                  Your delivery address will be saved automatically on your first order.
                </p>
              )}
            </div>
          </div>

          {/* Orders & Tracking History (8 cols) */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-[#ddd5c9] p-6 space-y-5">
              <h2 className="font-serif text-xl font-normal text-[#1a1816] border-b border-[#ddd5c9] pb-3 flex items-center gap-2">
                <Package className="w-4 h-4 stroke-[1.4]" /> Your Orders ({orders.length})
              </h2>

              {orders.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <p className="text-sm text-[#6f6a63] font-light">
                    You have not placed any orders with this account yet.
                  </p>
                  <Link href="/new-arrivals" className="atelier-btn">
                    <span>Explore New Arrivals</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#ddd5c9]">
                  {orders.map((order) => (
                    <div key={order.id} className="py-5 first:pt-0 last:pb-0 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="font-serif text-lg text-[#1a1816]">
                            #{order.orderNumber}
                          </span>
                          <p className="text-[11px] text-[#6f6a63] font-light">
                            Placed on{' '}
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-1 bg-[#f1ece4] border border-[#ddd5c9] cap text-[9px] text-[#1a1816]">
                            {order.shipmentStatus
                              ? order.shipmentStatus.replace(/_/g, ' ')
                              : order.status}
                          </span>
                          <span className="font-serif text-base text-[#1a1816]">
                            {formatINR(order.total)}
                          </span>
                        </div>
                      </div>

                      {order.awbCode && (
                        <div className="text-xs text-[#6f6a63] font-light flex items-center gap-2">
                          <Truck className="w-3.5 h-3.5 text-[#b08d4f]" />
                          <span>
                            {order.courier || 'Courier'} · AWB:{' '}
                            <strong className="font-mono font-normal text-[#1a1816]">
                              {order.awbCode}
                            </strong>
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="text-xs text-[#6f6a63] font-light">
                          {order.items?.length || 0} item(s) · {order.paymentMethod} ({order.paymentStatus})
                        </span>
                        <Link
                          href={`/track-order?orderNumber=${encodeURIComponent(
                            order.orderNumber
                          )}&phone=${encodeURIComponent(customer.phone)}`}
                          className="cap text-[10px] text-[#1a1816] hover:text-[#b08d4f] atelier-link"
                        >
                          Track Shipment
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
