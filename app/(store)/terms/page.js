import Link from 'next/link';

export const metadata = {
  title: 'Terms & Conditions | Muskan Collection',
  description: 'Terms of service and customer conditions for purchasing from Muskan Collection.',
};

export default function TermsPage() {
  return (
    <div className="bg-offwhite min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <nav className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 font-medium">
          <Link href="/" className="hover:text-[var(--text-primary)] transition">Home</Link>
          <span>/</span>
          <span className="text-burgundy font-semibold">Terms & Conditions</span>
        </nav>

        <div className="bg-white rounded-2xl border border-rose-light p-6 sm:p-10 shadow-xs space-y-6">
          <div className="border-b border-rose-light pb-4">
            <h1 className="font-serif text-3xl font-bold text-burgundy">Terms of Service</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">Effective Date: November 2026</p>
          </div>

          <div className="prose prose-stone text-xs sm:text-sm leading-relaxed space-y-4 text-[var(--text-secondary)]">
            <p>
              Welcome to <strong>Muskan Collection</strong>. By browsing, inquiring, or placing orders through our website, you agree to comply with and be bound by the following terms and conditions.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">1. Boutique Overview</h3>
            <p>
              Muskan Collection is a proprietary fashion and ethnic wear boutique founded by <strong>Piyush Jethani</strong>, operating in Mumbai, India since 2015. All items displayed are authentic boutique creations and curated designer wear.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">2. Product Descriptions & Color Accuracy</h3>
            <p>
              We make every endeavor to present the true colors, embroideries, and textures of our couture outfits. However, due to variations in digital screens and photographic lighting, minor tonal discrepancies may occur and are inherent to artisanal textiles.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">3. Orders & Phone/WhatsApp Confirmation</h3>
            <p>
              Orders submitted through our website represent an expression of intent to purchase. Our customer support concierge will verify the delivery address and order details by phone or WhatsApp before the parcel is prepared and dispatched from our atelier.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">4. Pricing & Taxes</h3>
            <p>
              All prices listed on the site are in Indian Rupees (₹, INR) and are inclusive of all applicable statutory taxes. We reserve the right to revise prices or discontinue products without prior notification.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">5. Intellectual Property</h3>
            <p>
              All trademarks, logos, photography, design layouts, and copy on this website are the intellectual property of Muskan Collection and may not be reproduced without prior written permission.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
