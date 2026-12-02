'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function ShopByCategory({ categories = [] }) {
  if (!categories || categories.length === 0) return null;

  return (
    <section
      id="curated"
      className="py-[clamp(56px,8vw,108px)] px-4 sm:px-8 lg:px-14 bg-[var(--bg2)] border-t border-[var(--line)] transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto">
        {/* Aurelia Centered Editorial Heading */}
        <div className="text-center rv">
          <h2 className="font-serif text-[clamp(28px,4vw,44px)] font-normal tracking-[0.02em] text-[var(--ink)]">
            Shop By Category
          </h2>
          <p className="max-w-[46ch] mx-auto mt-3 text-[var(--mute)] text-sm sm:text-[15px] font-light">
            Handcrafted silhouettes celebrating heritage craftsmanship.
          </p>
        </div>

        {/* Balanced Editorial Portrait Cards Grid aligned with UI */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-7 mt-10 sm:mt-12 rv">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group relative aspect-[4/5] rounded-[14px] overflow-hidden bg-[var(--bg2)] border border-[var(--line)] text-[#fbf9f6] flex flex-col justify-end items-center text-center p-5 sm:p-7 transition-all duration-300 hover:border-[var(--gold)] hover:shadow-rose"
            >
              <Image
                src={
                  cat.image ||
                  'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=85'
                }
                alt={cat.name}
                fill
                unoptimized={(cat.image || '').startsWith('/uploads')}
                className="object-cover object-top transition-transform duration-[800ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.06]"
                sizes="(max-width: 768px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              <div className="relative z-10 w-full">
                <span className="cap text-xs sm:text-[13px] text-[#fbf9f6] group-hover:text-[#d4af37] transition-colors block">
                  {cat.name}
                </span>
                {cat._count?.products !== undefined && (
                  <span className="text-[11px] text-[#fbf9f6]/80 font-light mt-1.5 block tracking-[0.14em] uppercase">
                    {cat._count.products} Designs
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
