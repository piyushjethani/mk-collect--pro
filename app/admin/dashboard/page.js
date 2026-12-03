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
          <p className="text-xs text-[var(--text-secondary)] font-medium">Loading boutique analytics...</p>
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
      color: 'text-[var(--text-primary)]',
      bg: 'bg-[var(--bg2)]',
    },
    {
      label: 'Categories',
      value: summary.totalCategories.toLocaleString('en-IN'),
      icon: Layers,
      href: '/admin/dashboard/categories',
      color: 'text-[var(--text-secondary)]',
      bg: 'bg-[var(--bg2)]',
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
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Dashboard Overview
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Muskan Collection · Live boutique performance & customer order management.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/dashboard/products/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--btn)] hover:opacity-90 text-[var(--btnink)] text-xs font-semibold shadow-sm transition-opacity"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--gold)]" />
            Add New Product
          </Link>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="bg-[var(--surface)] p-5 rounded-2xl border border-[var(--line)] shadow-sm hover:border-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {stat.label}
                </span>
                <div className={`w-8 h-8 rounded-full ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-serif text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  {stat.value}
                </span>
                <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Orders Trend Chart (Recharts) */}
      <div className="bg-[var(--surface)] p-6 sm:p-8 rounded-2xl border border-[var(--line)] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="font-serif text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[var(--text-secondary)]" />
              Orders (Last 30 Days)
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Daily order volume & customer demand curve
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-[var(--text-muted)] font-medium block">
              Total Boutique Revenue
            </span>
            <div className="font-serif text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              {formatINR(summary.totalRevenue)}
            </div>
          </div>
        </div>

        <div className="w-full h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="orderGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#B89B65" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#B89B65" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                axisLine={{ stroke: 'var(--line)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-[var(--surface)] p-3 rounded-xl border border-[var(--line)] shadow-lg text-xs">
                        <p className="font-bold text-[var(--text-primary)]">{label}</p>
                        <p className="text-[var(--text-secondary)] mt-1">
                          Orders: <strong className="text-[var(--text-primary)]">{payload[0].value}</strong>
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
                stroke="#D4B982"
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
        <div className="lg:col-span-7 bg-[var(--surface)] rounded-2xl border border-[var(--line)] shadow-sm p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--line)] mb-4">
            <h3 className="font-serif text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--text-secondary)]" /> Recent Orders
            </h3>
            <Link
              href="/admin/dashboard/orders"
              className="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--gold)] hover:underline"
            >
              View All ({summary.totalOrders})
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--text-muted)] font-semibold uppercase tracking-wider">
                  <th className="pb-2.5">Order ID</th>
                  <th className="pb-2.5">Customer</th>
                  <th className="pb-2.5">Total</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {recentOrders && recentOrders.length > 0 ? (
                  recentOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                      <td className="py-3 font-mono font-bold text-[var(--text-primary)]">
                        #{o.orderNumber}
                      </td>
                      <td className="py-3">
                        <div className="font-medium text-[var(--text-primary)]">
                          {o.customerName}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          +91 {o.customerPhone}
                        </div>
                      </td>
                      <td className="py-3 font-bold text-[var(--text-primary)]">
                        {formatINR(o.total)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                            o.status === 'DELIVERED'
                              ? 'bg-green-100 text-green-800'
                              : o.status === 'CONFIRMED'
                              ? 'bg-blue-100 text-blue-800'
                              : o.status === 'PROCESSING'
                              ? 'bg-purple-100 text-purple-800'
                              : o.status === 'DISPATCHED' || o.status === 'SHIPPED'
                              ? 'bg-amber-100 text-amber-800'
                              : o.status === 'CANCELLED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-[var(--bg2)] text-[var(--text-primary)] border border-[var(--line)]'
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[var(--text-muted)]">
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
          <div className="bg-[var(--surface)] rounded-2xl border border-[var(--line)] shadow-sm p-6">
            <h3 className="font-serif text-base font-bold text-[var(--text-primary)] pb-3 border-b border-[var(--line)] mb-4 flex items-center justify-between">
              <span>Top Selling Couture</span>
              <span className="text-xs font-sans text-[var(--text-muted)] font-medium">
                By Sold Units
              </span>
            </h3>

            <div className="space-y-3">
              {topProducts && topProducts.length > 0 ? (
                topProducts.map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-[var(--bg2)] border border-[var(--line)] flex-shrink-0">
                      <Image
                        src={p.imageUrl}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">
                        {p.name}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)]">
                        {p.category?.name || 'Couture'}
                      </p>
                      <p className="text-xs font-bold text-[var(--text-secondary)]">
                        {formatINR(p.basePrice)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        {p.soldCount} sold
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                  No sales recorded yet.
                </p>
              )}
            </div>
          </div>

          {/* Active Festive Event Card */}
          {activeFestivals && activeFestivals.length > 0 && (
            <div className="bg-[#1A1817] text-[#F5F1EA] border border-[#2F2B27] rounded-2xl p-6 shadow-md relative overflow-hidden">
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-champagne text-[#111111] text-xs font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3 h-3" /> Active Campaign
                </span>
                <h4 className="font-serif text-lg font-bold text-[#F5F1EA]">
                  {activeFestivals[0].name}
                </h4>
                <p className="text-xs text-[#D6CFC4] mt-1 line-clamp-2 leading-[1.6]">
                  {activeFestivals[0].description || 'Festival special showcases active across the boutique.'}
                </p>
                <div className="flex items-center gap-2 mt-4 text-xs text-champagne font-semibold">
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