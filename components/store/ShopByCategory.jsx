'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function ShopByCategory({ categories = [] }) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="py-14 sm:py-20 bg-offwhite">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Golden Rules */}
        <div className="flex flex-col items-center justify-center text-center mb-10 sm:mb-14">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 sm:w-20 h-[1px] bg-champagne" />
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-burgundy tracking-tight">
              Shop By Category
            </h2>
            <div className="w-12 sm:w-20 h-[1px] bg-champagne" />
          </div>
          <p className="font-serif italic text-xs sm:text-sm text-deep-rose max-w-md">
            Handcrafted silhouettes celebrating heritage craftsmanship
          </p>
        </div>

        {/* Arch Category Tiles Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group flex flex-col items-center text-center"
            >
              {/* Mughal Arch Card */}
              <div className="relative w-full aspect-[3/4] rounded-t-[60px] sm:rounded-t-[80px] overflow-hidden border-2 border-rose-light group-hover:border-champagne shadow-sm group-hover:shadow-rose transition-all duration-300 bg-blush">
                <Image
                  src={cat.image || 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&h=800&q=80'}
                  alt={cat.name}
                  fill
                  className="object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              {/* Category Label */}
              <h3 className="mt-3.5 font-serif text-sm sm:text-base font-semibold text-ink group-hover:text-burgundy transition-colors">
                {cat.name}
              </h3>
              {cat._count?.products !== undefined && (
                <span className="text-[11px] text-deep-rose/70 font-medium">
                  {cat._count.products} Designs
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
