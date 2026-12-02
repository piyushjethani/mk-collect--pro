'use client';

import Link from 'next/link';
import ProductCard from './ProductCard';

export default function NewArrivals({ products = [] }) {
  if (!products || products.length === 0) return null;

  return (
    <section
      id="new"
      className="py-[clamp(56px,9vw,112px)] px-4 sm:px-8 lg:px-14 bg-[var(--bg)] border-t border-[var(--line)] transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto">
        {/* Centered Serif Heading */}
        <div className="text-center rv">
          <h2 className="font-serif text-[clamp(28px,4vw,44px)] font-normal tracking-[0.02em] text-[var(--ink)]">
            New Arrivals
          </h2>
          <p className="max-w-[46ch] mx-auto mt-3 text-[var(--mute)] text-sm sm:text-[15px] font-light">
            The latest couture drops curated for the modern Indian woman.
          </p>
        </div>

        {/* Product Grid (.grid) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-8 sm:gap-y-10 mt-11">
          {products.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Centered Sharp Editorial Button */}
        <div className="mt-14 text-center rv">
          <Link href="/new-arrivals" className="atelier-btn">
            View All New Arrivals
          </Link>
        </div>
      </div>
    </section>
  );
}
