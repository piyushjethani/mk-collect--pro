'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function FestivalSpecial({ festivals = [] }) {
  if (!festivals || festivals.length === 0) return null;

  return (
    <section className="py-[clamp(56px,9vw,112px)] px-4 sm:px-8 lg:px-14 bg-[var(--bg)] border-t border-[var(--line)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Centered Editorial Heading */}
        <div className="text-center rv">
          <span className="cap text-[var(--gold)] block mb-2">Curated This Season</span>
          <h2 className="font-serif text-[clamp(28px,4vw,44px)] font-normal tracking-[0.02em] text-[var(--ink)]">
            Festival Special
          </h2>
          <p className="max-w-[46ch] mx-auto mt-3 text-[var(--mute)] text-sm sm:text-[15px] font-light">
            Curated festive edits designed for royal celebrations.
          </p>
        </div>

        {/* Editorial Portrait Cards Grid matching UI */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-11 rv">
          {festivals.slice(0, 8).map((f) => (
            <Link
              key={f.id}
              href={`/festival/${f.slug}`}
              className="group relative aspect-[3/4] rounded-[14px] overflow-hidden bg-[var(--bg2)] border border-[var(--line)] text-[#ffffff] flex items-end justify-center p-5 sm:p-6 text-center transition-all duration-300 hover:border-[var(--gold)]"
            >
              <Image
                src={
                  f.banner ||
                  'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80'
                }
                alt={f.name}
                fill
                unoptimized={(f.banner || '').startsWith('/uploads')}
                className="object-cover object-top transition-transform duration-[800ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.06]"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

              <div className="relative z-10">
                <span className="cap text-[#ffffff] block group-hover:text-[#B89B65] transition-colors">
                  {f.name}
                </span>
                {f._count?.products > 0 && (
                  <span className="text-xs text-[#ffffff]/75 block mt-1 tracking-wider uppercase font-light">
                    {f._count.products} {f._count.products === 1 ? 'Dress' : 'Dresses'}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center rv">
          <Link href="/festival" className="atelier-btn">
            Explore All Festivals
          </Link>
        </div>
      </div>
    </section>
  );
}
