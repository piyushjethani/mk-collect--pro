import Link from 'next/link';
import { Truck, Clock, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Shipping & Delivery Policy | Muskan Collection',
  description: 'Pan-India shipping rates, delivery timelines, and order tracking details.',
};

export default function ShippingPolicyPage() {
  return (
    <div className="bg-offwhite min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <nav className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 font-medium">
          <Link href="/" className="hover:text-[var(--text-primary)] transition">Home</Link>
          <span>/</span>
          <span className="text-burgundy font-semibold">Shipping Policy</span>
        </nav>

        <div className="bg-white rounded-2xl border border-rose-light p-6 sm:p-10 shadow-xs space-y-6">
          <div className="border-b border-rose-light pb-4">
            <h1 className="font-serif text-3xl font-bold text-burgundy">Shipping & Delivery Policy</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">Pan-India Insured Doorstep Delivery</p>
          </div>

          <div className="prose prose-stone text-xs sm:text-sm leading-relaxed space-y-4 text-[var(--text-secondary)]">
            <p>
              Muskan Collection delivers to over 19,000+ PIN codes across India through premier courier partners including BlueDart, Delhivery, and DTDC.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">1. Delivery Charges</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Free Shipping:</strong> On all orders above <strong>₹25,000</strong>.</li>
              <li><strong>Standard Shipping:</strong> A flat delivery fee of <strong>₹250</strong> applies to orders below ₹25,000.</li>
            </ul>

            <h3 className="font-serif text-base font-bold text-ink pt-2">2. Processing & Dispatch Timelines</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Ready-to-Ship Outfits:</strong> Dispatched from our Mumbai boutique within <strong>24 to 48 hours</strong> after phone/WhatsApp order confirmation.</li>
              <li><strong>Semi-Stitched & Custom Blouses:</strong> Dispatched within <strong>4 to 7 business days</strong> to accommodate precise tailoring.</li>
              <li><strong>Bridal Couture Trousseaux:</strong> 2 to 3 weeks with regular video progress updates.</li>
            </ul>

            <h3 className="font-serif text-base font-bold text-ink pt-2">3. Estimated Delivery Times</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Metro Cities (Mumbai, Delhi, Bangalore, etc.):</strong> 2 to 4 business days.</li>
              <li><strong>Tier-2 & Tier-3 Cities:</strong> 4 to 6 business days.</li>
              <li><strong>Remote / Northeast Regions:</strong> 6 to 9 business days.</li>
            </ul>

            <h3 className="font-serif text-base font-bold text-ink pt-2">4. Order Tracking</h3>
            <p>
              Once your parcel is dispatched, a tracking number and courier link are shared directly with you via WhatsApp and SMS. You can also track your consignment anytime on our website at <Link href="/track-order" className="text-burgundy font-semibold underline">Track Order</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
