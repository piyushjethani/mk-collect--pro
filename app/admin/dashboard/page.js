'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Package,
  Layers,
  ShoppingCart,
  MessageSquare,
  TrendingUp,
  ArrowUpRight,
  Clock,
  Sparkles,
  Calendar,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getDashboardStats } from '@/services/admin.service';
import { formatINR } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        const stats = await getDashboardStats();
        setData(stats);
      } catch (err) {
        console.error('Failed to load dashboard statistics:', err);
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-burgundy animate-spin mx-auto mb-3" />
          <p className="text-xs text-deep-rose font-medium">Loading boutique analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm flex items-center gap-3">
        <AlertCircle className="w-5 h-5 flex-shrink-0" />
        <span>{error || 'Unable to retrieve dashboard metrics.'}</span>
      </div>
    );
  }

  const { summary, chartData, recentOrders, topProducts, activeFestivals } = data;

  const statCards = [
    {
      label: 'Total Products',
      value: summary.totalProducts.toLocaleString('en-IN'),
      icon: Package,
      href: '/admin/dashboard/products',
      color: 'text-burgundy',
      bg: 'bg-blush/40',
    },
    {
      label: 'Categories',
      value: summary.totalCategories.toLocaleString('en-IN'),
      icon: Layers,
      href: '/admin/dashboard/categories',
      color: 'text-deep-rose',
      bg: 'bg-blush/40',
    },
    {
      label: 'Total Orders',
      value: summary.totalOrders.toLocaleString('en-IN'),
      icon: ShoppingCart,
      href: '/admin/dashboard/orders',
      color: 'text-emerald-700',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Enquiries',
      value: summary.totalEnquiries.toLocaleString('en-IN'),
      icon: MessageSquare,
      href: '/admin/dashboard/enquiries',
      color: 'text-amber-700',
      bg: 'bg-amber-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-ink/70 mt-1">
            Muskan Collection · Live boutique performance & customer order management.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/dashboard/products/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-champagne" />
            Add New Product
          </Link>
        </div>
      </div>

      {/* 4 Stat Cards Matching Image 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="bg-white p-5 rounded-2xl border border-rose-light shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-deep-rose/80">{stat.label}</span>
                <div className={`w-8 h-8 rounded-full ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
                  {stat.value}
                </span>
                <ArrowUpRight className="w-4 h-4 text-deep-rose/40 group-hover:text-burgundy transition-colors" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Orders Trend Chart (Recharts) */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-light shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="font-serif text-lg font-bold text-burgundy flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-burgundy" />
              Orders (Last 30 Days)
            </h2>
            <p className="text-xs text-deep-rose/70 mt-0.5">
              Daily order volume & customer demand curve
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-deep-rose/70">Total Boutique Revenue</span>
            <div className="font-serif text-lg sm:text-xl font-bold text-burgundy">
              {formatINR(summary.totalRevenue)}
            </div>
          </div>
        </div>

        <div className="w-full h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="orderGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9B2C4B" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#9B2C4B" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: '#853E56' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#853E56' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 rounded-xl border border-rose-light shadow-lg text-xs">
                        <p className="font-bold text-burgundy">{label}</p>
                        <p className="text-ink/80 mt-1">
                          Orders: <strong>{payload[0].value}</strong>
                        </p>
                        <p className="text-emerald-700">
                          Volume: <strong>{formatINR(payload[0].payload.revenue)}</strong>
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="orders"
                stroke="#9B2C4B"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#orderGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders & Top Selling Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Recent Orders Table (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-rose-light shadow-sm p-6">
          <div className="flex items-center justify-between pb-4 border-b border-rose-light/60 mb-4">
            <h3 className="font-serif text-base font-bold text-burgundy flex items-center gap-2">
              <Clock className="w-4 h-4 text-burgundy" /> Recent Orders
            </h3>
            <Link
              href="/admin/dashboard/orders"
              className="text-xs font-semibold text-burgundy hover:underline"
            >
              View All ({summary.totalOrders})
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-rose-light/40 text-deep-rose/70 font-semibold uppercase tracking-wider">
                  <th className="pb-2">Order ID</th>
                  <th className="pb-2">Customer</th>
                  <th className="pb-2">Total</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-light/30">
                {recentOrders && recentOrders.length > 0 ? (
                  recentOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-blush/20 transition-colors">
                      <td className="py-2.5 font-mono font-bold text-burgundy">
                        #{o.orderNumber}
                      </td>
                      <td className="py-2.5">
                        <div className="font-medium text-ink">{o.customerName}</div>
                        <div className="text-[10px] text-deep-rose/60">+91 {o.customerPhone}</div>
                      </td>
                      <td className="py-2.5 font-bold text-ink">{formatINR(o.total)}</td>
                      <td className="py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            o.status === 'DELIVERED'
                              ? 'bg-green-100 text-green-800'
                              : o.status === 'CONFIRMED'
                              ? 'bg-blue-100 text-blue-800'
                              : o.status === 'PROCESSING'
                              ? 'bg-purple-100 text-purple-800'
                              : o.status === 'SHIPPED'
                              ? 'bg-amber-100 text-amber-800'
                              : o.status === 'CANCELLED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-blush text-burgundy'
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-deep-rose/60">
                      No customer orders placed yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Selling & Upcoming Festival (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Top Selling Products */}
          <div className="bg-white rounded-2xl border border-rose-light shadow-sm p-6">
            <h3 className="font-serif text-base font-bold text-burgundy pb-3 border-b border-rose-light/60 mb-4 flex items-center justify-between">
              <span>Top Selling Couture</span>
              <span className="text-xs font-sans text-deep-rose/70 font-normal">By Sold Units</span>
            </h3>

            <div className="space-y-3">
              {topProducts && topProducts.length > 0 ? (
                topProducts.map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-blush/30 border border-rose-light flex-shrink-0">
                      <Image
                        src={p.imageUrl}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-burgundy truncate">{p.name}</h4>
                      <p className="text-[11px] text-deep-rose/70">{p.category?.name || 'Couture'}</p>
                      <p className="text-xs font-bold text-ink">{formatINR(p.basePrice)}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {p.soldCount} sold
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-deep-rose/60 py-4 text-center">No sales recorded yet.</p>
              )}
            </div>
          </div>

          {/* Active Festive Event Card */}
          {activeFestivals && activeFestivals.length > 0 && (
            <div className="bg-gradient-to-br from-burgundy to-deep-rose text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-champagne text-ink text-[10px] font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3 h-3" /> Active Campaign
                </span>
                <h4 className="font-serif text-lg font-bold">{activeFestivals[0].name}</h4>
                <p className="text-xs text-rose-light/90 mt-1 line-clamp-2">
                  {activeFestivals[0].description || 'Festival special showcases active across the boutique.'}
                </p>
                <div className="flex items-center gap-2 mt-4 text-[11px] text-champagne font-semibold">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Now Live on Storefront</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}