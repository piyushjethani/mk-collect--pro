'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export default function FestivalSpecial({ festivals = [] }) {
  if (!festivals || festivals.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-white border-t border-rose-light/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center justify-center text-center mb-8 sm:mb-12">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 sm:w-20 h-[1px] bg-champagne" />
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-burgundy tracking-tight">
              Festival Special
            </h2>
            <div className="w-12 sm:w-20 h-[1px] bg-champagne" />
          </div>
          <p className="font-serif italic text-xs sm:text-sm text-deep-rose">
            Curated festive edits designed for royal celebrations
          </p>
        </div>

        {/* 4 Festive Tiles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {festivals.slice(0, 4).map((f) => (
            <Link
              key={f.id}
              href={`/festival/${f.slug}`}
              className="group relative h-48 sm:h-56 rounded-2xl overflow-hidden shadow-sm hover:shadow-rose transition-all duration-300 border border-rose-light"
            >
              <Image
                src={f.banner || 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80'}
                alt={f.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.75]"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-burgundy/30 to-transparent" />

              <div className="absolute inset-0 p-5 flex flex-col justify-end text-white">
                <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug mb-1 text-white group-hover:text-champagne transition-colors">
                  {f.name}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-champagne font-medium">
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
