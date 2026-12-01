'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function FestivalSpecial({ festivals = [] }) {
  if (!festivals || festivals.length === 0) return null;

  return (
    <section className="py-[clamp(56px,9vw,120px)] px-4 sm:px-8 lg:px-14 bg-[#f1ece4]/55 border-t border-[#ddd5c9]">
      <div className="max-w-7xl mx-auto">
        {/* Aurelia Centered Editorial Heading */}
        <div className="text-center rv">
          <span className="cap text-[#b08d4f] block mb-2">Curated This Season</span>
          <h2 className="font-serif text-[clamp(28px,4vw,44px)] font-normal tracking-[0.02em] text-[#1a1816]">
            Festival Special
          </h2>
          <p className="max-w-[46ch] mx-auto mt-3 text-[#6f6a63] text-sm sm:text-[15px] font-light">
            Curated festive edits designed for royal celebrations.
          </p>
        </div>

        {/* 4 Editorial 3:4 Portrait Cards matching .four */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-11 rv">
          {festivals.slice(0, 4).map((f) => (
            <Link
              key={f.id}
              href={`/festival/${f.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-[#f1ece4] text-[#fbf9f6] flex items-end justify-center p-5 text-center"
            >
              <Image
                src={
                  f.banner ||
                  'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80'
                }
                alt={f.name}
                fill
                className="object-cover object-top transition-transform duration-[800ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.06]"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

              <div className="relative z-10">
                <span className="cap text-[#fbf9f6] block group-hover:text-[#b08d4f] transition-colors">
                  {f.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
