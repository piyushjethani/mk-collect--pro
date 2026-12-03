import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  Heart,
  ShieldCheck,
  Truck,
  Award,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';

export const metadata = {
  title: 'About Us | Muskan Collection — Founded by Piyush Jethani',
  description: 'Discover the story of Muskan Collection, trusted Indian ethnic and luxury bridal wear boutique since 2015 founded by Piyush Jethani.',
};

export default function AboutUsPage() {
  return (
    <div className="bg-offwhite min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Breadcrumb */}
        <nav className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 font-medium">
          <Link href="/" className="hover:text-[var(--text-primary)] transition">Home</Link>
          <span>/</span>
          <span className="text-burgundy font-semibold">About Us</span>
        </nav>

        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="h-px w-8 sm:w-12 bg-champagne" />
            <span className="text-xs font-semibold tracking-widest uppercase text-champagne">
              Our Heritage & Passion
            </span>
            <span className="h-px w-8 sm:w-12 bg-champagne" />
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-burgundy tracking-tight">
            Elegance in Every Thread
          </h1>
          <p className="text-[var(--text-secondary)] text-sm sm:text-base mt-4 leading-relaxed font-light">
            Founded in 2015 by Piyush Jethani, Muskan Collection is an ode to timeless Indian craftsmanship, regal bridal couture, and the delicate art of bespoke celebratory dressing.
          </p>
        </div>

        {/* Founder Story Card */}
        <div className="bg-white rounded-3xl border border-rose-light p-8 sm:p-12 shadow-sm relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5 relative aspect-[3/4] rounded-2xl overflow-hidden bg-[var(--bg2)] shadow-md">
              <Image
                src="https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"
                alt="Muskan Collection Atelier"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-xs uppercase tracking-wider font-semibold text-champagne block">
                  Trusted Boutique Since 2015
                </span>
                <p className="font-serif text-lg font-bold">Mumbai Flagship Atelier</p>
              </div>
            </div>

            <div className="md:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush/60 text-[var(--text-secondary)] text-xs font-semibold">
                <Award className="w-3.5 h-3.5" /> Founder&apos;s Vision
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
                A Decade of Dressing India&apos;s Royal Celebrations
              </h2>
              <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                <p>
                  Muskan Collection began in 2015 under the visionary leadership of Piyush Jethani with a singular ambition: to bridge classical royal Indian silhouettes with contemporary, effortless silhouettes for modern women.
                </p>
                <p>
                  What started as an intimate boutique has grown into a trusted destination for bridal trousseaux, festive edits, and heirloom occasion wear. Each lehenga, saree, and sharara set is conceptualized with months of intricate zardozi, hand-placed crystals, and artisanal dabka embroidery.
                </p>
                <p className="italic text-burgundy font-serif font-medium text-base pt-2">
                  &ldquo;A woman&apos;s outfit on her special day is not merely fabric; it is a tapestry of her aspirations, memories, and familial celebration. We treat every stitch with that sacred reverence.&rdquo;
                </p>
                <p className="font-semibold text-ink text-xs uppercase tracking-wider">
                  — Piyush Jethani, Founder
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div>
          <div className="text-center mb-10">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
              The Four Pillars of Muskan Collection
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-2">Our commitment to every bride and discerning patron.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-rose-light text-center space-y-3 shadow-2xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-blush text-burgundy flex items-center justify-center mx-auto">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-base font-bold text-ink">Artisanal Mastery</h4>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Handcrafted by multigenerational master karigars specializing in authentic zardozi, gota, and threadwork.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-rose-light text-center space-y-3 shadow-2xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-blush text-burgundy flex items-center justify-center mx-auto">
                <Heart className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-base font-bold text-ink">Pure Silks & Velvets</h4>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                We select only premium micro-velvets, pure Banarasi georgettes, raw silks, and delicate Italian tulles.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-rose-light text-center space-y-3 shadow-2xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-blush text-burgundy flex items-center justify-center mx-auto">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-base font-bold text-ink">Custom Fit Guarantee</h4>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Bespoke waist, blouse, and length customizations tailored to your exact measurements via WhatsApp concierge.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-rose-light text-center space-y-3 shadow-2xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-blush text-burgundy flex items-center justify-center mx-auto">
                <Truck className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-base font-bold text-ink">Pan-India Express</h4>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Insured doorstep express dispatch across every corner of India with real-time tracking support.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="bg-[#171717] border border-[#2F2B27] rounded-3xl p-8 sm:p-12 text-[#F5F1EA] text-center shadow-lg space-y-5">
          <h3 className="font-serif text-2xl sm:text-4xl font-bold text-[#D4B982]">
            Ready to Discover Your Dream Outfit?
          </h3>
          <p className="text-sm text-[#D6CFC4] max-w-xl mx-auto leading-[1.6]">
            Browse our new bridal and festive arrivals online, or chat directly with our founder and master stylists.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/new-arrivals"
              className="w-full sm:w-auto px-6 py-3 bg-[#F5F1EA] text-[#111111] text-xs font-semibold rounded-xl hover:bg-[#D4B982] hover:text-[#111111] transition flex items-center justify-center gap-2"
            >
              <span>Explore New Arrivals</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`https://wa.me/919829356967?text=${encodeURIComponent(
                'Namaste Piyush ji! I would like to schedule a personal bridal styling consultation.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Book Styling Call</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
