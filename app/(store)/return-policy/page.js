import Link from 'next/link';
import { RefreshCcw, ShieldCheck, AlertCircle } from 'lucide-react';

export const metadata = {
  title: 'Return & Exchange Policy | Muskan Collection',
  description: 'Learn about our return, exchange, and alteration policies for bespoke ethnic wear.',
};

export default function ReturnPolicyPage() {
  return (
    <div className="bg-offwhite min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <nav className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 font-medium">
          <Link href="/" className="hover:text-[var(--text-primary)] transition">Home</Link>
          <span>/</span>
          <span className="text-burgundy font-semibold">Return & Exchange Policy</span>
        </nav>

        <div className="bg-white rounded-2xl border border-rose-light p-6 sm:p-10 shadow-xs space-y-6">
          <div className="border-b border-rose-light pb-4">
            <h1 className="font-serif text-3xl font-bold text-burgundy">Return & Exchange Policy</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">Hassle-Free Alterations & Sizing Support</p>
          </div>

          <div className="prose prose-stone text-xs sm:text-sm leading-relaxed space-y-4 text-[var(--text-secondary)]">
            <p>
              At <strong>Muskan Collection</strong>, we take immense pride in the craftsmanship of each hand-tailored outfit. Our goal is complete delight on your festive or wedding day.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">1. 7-Day Exchange Window</h3>
            <p>
              If your outfit arrives with any size discrepancy, you may request an exchange or custom alteration within <strong>7 days</strong> of delivery. The item must be unused, unwashed, with all boutique tags and original packaging intact.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">2. Complimentary Sizing Alterations</h3>
            <p>
              Because couture garments often require personalized fitting adjustments, we offer complimentary alteration assistance. Contact our Mumbai atelier via WhatsApp with your required measurement adjustments.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">3. Non-Returnable Items</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Custom-stitched bridal lehengas modified to unique personal measurements provided during consultation.</li>
              <li>Garments that show signs of perfume, wear, makeup stains, or detached security tags.</li>
              <li>Items purchased during clearance or final sale events.</li>
            </ul>

            <h3 className="font-serif text-base font-bold text-ink pt-2">4. Damaged or Defective Parcels</h3>
            <p>
              In the unlikely event of transit damage or manufacturing defect, notify us within <strong>48 hours</strong> of delivery with clear photographs via WhatsApp at +91 98765 43210 or email. We will arrange a reverse pickup and priority replacement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
