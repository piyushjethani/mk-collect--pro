'use client';

import { Sparkles, ShieldCheck, Truck, MessageCircle } from 'lucide-react';

const iconMap = {
  gem: Sparkles,
  'shield-check': ShieldCheck,
  truck: Truck,
  'message-circle': MessageCircle,
};

export default function TrustStrip({ items = [] }) {
  const trustPoints = items.length > 0 ? items : [
    { title: 'Premium Collection', subtitle: 'Curated Designs', icon: 'gem' },
    { title: 'Trusted Boutique', subtitle: 'Since 2015', icon: 'shield-check' },
    { title: 'Pan India Delivery', subtitle: 'Across India', icon: 'truck' },
    { title: 'Custom Inquiries', subtitle: 'Call / WhatsApp', icon: 'message-circle' },
  ];

  return (
    <section className="bg-white border-y border-rose-light/70 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {trustPoints.map((item, index) => {
            const Icon = iconMap[item.icon] || Sparkles;

            return (
              <div key={index} className="flex items-center gap-3.5 group">
                <div className="w-11 h-11 rounded-full bg-blush flex items-center justify-center shrink-0 border border-rose-light text-burgundy group-hover:bg-burgundy group-hover:text-white transition-colors duration-300">
                  <Icon className="w-5 h-5 stroke-[1.8px]" />
                </div>
                <div className="flex flex-col">
                  <h4 className="font-serif text-xs sm:text-sm font-bold text-ink leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-deep-rose/80 font-medium">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
