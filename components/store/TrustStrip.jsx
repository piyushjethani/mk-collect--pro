'use client';

import { Sparkles, ShieldCheck, Truck, MessageCircle } from 'lucide-react';

const iconMap = {
  gem: Sparkles,
  'shield-check': ShieldCheck,
  truck: Truck,
  'message-circle': MessageCircle,
};

export default function TrustStrip({ items = [] }) {
  const trustPoints =
    items.length > 0
      ? items
      : [
          { title: 'Premium Collection', subtitle: 'Curated Designs', icon: 'gem' },
          { title: 'Trusted Boutique', subtitle: 'Since 2015', icon: 'shield-check' },
          { title: 'Pan India Delivery', subtitle: 'Across India', icon: 'truck' },
          { title: 'Custom Inquiries', subtitle: 'Call / WhatsApp', icon: 'message-circle' },
        ];

  return (
    <section className="bg-[#f1ece4] border-y border-[#ddd5c9] py-6 sm:py-7 px-4 sm:px-8 lg:px-14">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {trustPoints.map((item, index) => {
            const Icon = iconMap[item.icon] || Sparkles;

            return (
              <div key={index} className="flex items-center gap-3.5 group">
                <div className="w-10 h-10 rounded-full border border-[#ddd5c9] bg-[#fbf9f6] flex items-center justify-center shrink-0 text-[#1a1816] group-hover:border-[#b08d4f] group-hover:text-[#b08d4f] transition-colors duration-300">
                  <Icon className="w-4 h-4 stroke-[1.35px]" />
                </div>
                <div className="flex flex-col">
                  <h4 className="font-serif text-sm sm:text-base font-normal text-[#1a1816] tracking-wide leading-tight">
                    {item.title}
                  </h4>
                  <p className="cap text-[9px] sm:text-[10px] text-[#6f6a63] mt-0.5">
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
