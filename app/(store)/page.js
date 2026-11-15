import Image from 'next/image';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 bg-offwhite text-ink text-center">
      <div className="max-w-xl mx-auto p-8 rounded-2xl bg-white/80 backdrop-blur shadow-rose border border-rose-light">
        <div className="relative w-48 h-24 mx-auto mb-6">
          <Image
            src="/logo/logo.png"
            alt="MUSKAN COLLECTION Logo"
            fill
            className="object-contain"
            priority
          />
        </div>
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="h-[1px] w-12 bg-champagne"></div>
          <span className="text-xs uppercase tracking-widest text-burgundy font-semibold">
            Boutique Est. 2015
          </span>
          <div className="h-[1px] w-12 bg-champagne"></div>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy mb-2">
          MUSKAN COLLECTION
        </h1>
        <p className="font-serif italic text-deep-rose text-lg mb-6">
          &ldquo;Elegance in Every Thread&rdquo;
        </p>
        <p className="text-sm text-ink/80 leading-relaxed mb-6">
          Phase 0 Initialized successfully. Full stack architecture ready with design tokens,
          typography, Next.js 14 App Router and Express backend.
        </p>
        <div className="flex flex-wrap justify-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-blush text-deep-rose font-medium border border-rose-light">
            Blush #FCE8EF
          </span>
          <span className="px-3 py-1 rounded-full bg-rose-light text-deep-rose font-medium">
            Rose Light #F6DDE5
          </span>
          <span className="px-3 py-1 rounded-full bg-rose-gold text-white font-medium">
            Rose Gold #B76E79
          </span>
          <span className="px-3 py-1 rounded-full bg-burgundy text-white font-medium">
            Burgundy #9B2C4B
          </span>
          <span className="px-3 py-1 rounded-full bg-champagne text-ink font-medium">
            Champagne #D4AF37
          </span>
        </div>
      </div>
    </main>
  );
}
