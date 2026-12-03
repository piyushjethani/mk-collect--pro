import Link from 'next/link';
import Image from 'next/image';
import { Sparkles, Calendar, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Festival Collections | Muskan Collection',
  description: 'Explore royal festive couture for Diwali, Eid, Navratri, and Wedding Season by Muskan Collection.',
};

export default async function FestivalsIndexPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  let festivals = [];
  try {
    const res = await fetch(`${apiUrl}/festivals`, { cache: 'no-store' });
    const data = await res.json();
    festivals = data.data || [];
  } catch (err) {
    console.error('Failed to fetch festivals:', err);
  }

  return (
    <div className="bg-offwhite min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-[var(--text-muted)] mb-6 flex items-center gap-1.5 font-medium">
          <Link href="/" className="hover:text-[var(--text-primary)] transition">Home</Link>
          <span>/</span>
          <span className="text-burgundy font-semibold">Festivals</span>
        </nav>

        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-px w-8 sm:w-12 bg-champagne" />
            <span className="text-xs font-semibold tracking-widest uppercase text-champagne">
              Royal Festive Edits
            </span>
            <span className="h-px w-8 sm:w-12 bg-champagne" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-burgundy">
            Festival Special Collections
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mt-3 leading-relaxed">
            From the radiance of Diwali to the celebrations of Eid and Navratri, discover our handpicked ethnic couture crafted to illuminate your festivities.
          </p>
        </div>

        {/* Festivals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {festivals.map((fest) => (
            <Link
              key={fest.id}
              href={`/festival/${fest.slug}`}
              className="group relative rounded-2xl overflow-hidden bg-white shadow-xs border border-rose-light flex flex-col hover:shadow-xl transition-all duration-300"
            >
              {/* Banner Image */}
              <div className="relative aspect-[16/9] w-full bg-[var(--bg2)] overflow-hidden">
                {fest.banner ? (
                  <Image
                    src={fest.banner}
                    alt={fest.name}
                    fill
                    unoptimized={fest.banner.startsWith('/uploads')}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-rose-light/20 text-burgundy font-serif">
                    {fest.name}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                
                {/* Overlay Content */}
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-burgundy/80 backdrop-blur-xs text-xs font-semibold text-champagne mb-2">
                    <Sparkles className="w-3 h-3" />
                    <span>Curated Festive Edit</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white group-hover:text-champagne transition-colors">
                    {fest.name}
                  </h2>
                </div>
              </div>

              {/* Card Footer */}
              <div className="p-5 flex items-center justify-between bg-white">
                <p className="text-xs text-[var(--text-secondary)] line-clamp-1 max-w-[70%]">
                  {fest.description || 'Exclusive bridal and festive luxury wear for celebrations.'}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy group-hover:text-[var(--text-primary)] transition">
                  <span>Explore Edit</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
