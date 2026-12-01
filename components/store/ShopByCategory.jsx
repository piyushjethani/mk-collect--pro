'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function ShopByCategory({ categories = [] }) {
  if (!categories || categories.length === 0) return null;

  return (
    <section
      id="curated"
      className="py-[clamp(56px,9vw,120px)] px-4 sm:px-8 lg:px-14 bg-[#fbf9f6] border-t border-[#ddd5c9]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Aurelia Centered Editorial Heading */}
        <div className="text-center rv">
          <h2 className="font-serif text-[clamp(28px,4vw,44px)] font-normal tracking-[0.02em] text-[#1a1816]">
            Shop By Category
          </h2>
          <p className="max-w-[46ch] mx-auto mt-3 text-[#6f6a63] text-sm sm:text-[15px] font-light">
            Handcrafted silhouettes celebrating heritage craftsmanship.
          </p>
        </div>

        {/* Clean Portrait Cards Grid (Aurelia .four aesthetic) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mt-11 rv">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-[#f1ece4] text-[#fbf9f6] flex flex-col justify-end items-center text-center p-4 sm:p-5"
            >
              <Image
                src={
                  cat.image ||
                  'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&h=800&q=80'
                }
                alt={cat.name}
                fill
                className="object-cover object-top transition-transform duration-[800ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.06]"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

              <div className="relative z-10">
                <span className="cap text-[#fbf9f6] block">{cat.name}</span>
                {cat._count?.products !== undefined && (
                  <span className="text-[10px] text-[#fbf9f6]/75 font-light mt-0.5 block tracking-wider">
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
