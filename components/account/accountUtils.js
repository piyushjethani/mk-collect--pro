export const resolveMediaUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('/uploads')) {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    return `${apiBase.replace(/\/api\/?$/, '')}${url}`;
  }
  return url;
};

export const ORDER_STATUS_META = {
  NEW: {
    label: 'Placed',
    badgeClass: 'bg-neutral-900 text-white border-neutral-900',
  },
  CONFIRMED: {
    label: 'Confirmed',
    badgeClass: 'bg-[#B69A69]/15 text-[#7A5E2B] border-[#B69A69]/40',
  },
  PROCESSING: {
    label: 'Packed',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  DISPATCHED: {
    label: 'Shipped',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  DELIVERED: {
    label: 'Delivered',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  CANCELLED: {
    label: 'Cancelled',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const getOrderDisplayStatus = (order) => {
  const ship = String(order?.shipmentStatus || '').toUpperCase();
  if (order?.status === 'CANCELLED') {
    return ORDER_STATUS_META.CANCELLED;
  }
  if (ship.includes('OUT_FOR_DELIVERY') || ship.includes('OUT FOR DELIVERY')) {
    return {
      label: 'Out for Delivery',
      badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    };
  }
  return ORDER_STATUS_META[order?.status] || ORDER_STATUS_META.NEW;
};

export const formatDateIN = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const CANCEL_REASONS = [
  'Ordered by mistake',
  'Wrong size/color',
  'Found a better price',
  'Delivery taking too long',
  'Want to change address',
  'Other',
];
