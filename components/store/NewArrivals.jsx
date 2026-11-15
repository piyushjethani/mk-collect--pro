'use client';

import Link from 'next/link';
import ProductCard from './ProductCard';

export default function NewArrivals({ products = [] }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-14 sm:py-20 bg-offwhite">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center justify-center text-center mb-10 sm:mb-14">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 sm:w-20 h-[1px] bg-champagne" />
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-burgundy tracking-tight">
              New Arrivals
            </h2>
            <div className="w-12 sm:w-20 h-[1px] bg-champagne" />
          </div>
          <p className="font-serif italic text-xs sm:text-sm text-deep-rose max-w-md">
            The latest couture drops curated for the modern Indian woman
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* View All Button */}
        <div className="mt-12 text-center">
          <Link
            href="/new-arrivals"
            className="inline-flex items-center justify-center px-8 py-3 rounded-full border border-burgundy text-burgundy hover:bg-burgundy hover:text-white text-xs sm:text-sm font-semibold tracking-wider transition-all duration-300 shadow-sm hover:shadow-rose"
          >
            <span>View All New Arrivals →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
