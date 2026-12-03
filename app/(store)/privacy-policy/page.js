import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | Muskan Collection',
  description: 'Privacy policy and data protection practices for Muskan Collection customers.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-offwhite min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <nav className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 font-medium">
          <Link href="/" className="hover:text-[var(--text-primary)] transition">Home</Link>
          <span>/</span>
          <span className="text-burgundy font-semibold">Privacy Policy</span>
        </nav>

        <div className="bg-white rounded-2xl border border-rose-light p-6 sm:p-10 shadow-xs space-y-6">
          <div className="border-b border-rose-light pb-4">
            <h1 className="font-serif text-3xl font-bold text-burgundy">Privacy Policy</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">Last Updated: November 2026</p>
          </div>

          <div className="prose prose-stone text-xs sm:text-sm leading-relaxed space-y-4 text-[var(--text-secondary)]">
            <p>
              At <strong>Muskan Collection</strong> (founded by Piyush Jethani, trusted boutique since 2015), we respect the privacy of our valued patrons and are committed to safeguarding personal data collected during visits to our website, boutique, and WhatsApp concierge.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">1. Information We Collect</h3>
            <p>
              We collect information that you voluntarily provide to us when placing an order, contacting our stylists, or requesting custom fittings:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Contact Information:</strong> Name, 10-digit mobile number, email address.</li>
              <li><strong>Delivery Details:</strong> Complete residential/office postal address, PIN code, and city.</li>
              <li><strong>Customer Inquiries & Measurements:</strong> Sizing preferences, bridal requirement messages, and order history.</li>
            </ul>

            <h3 className="font-serif text-base font-bold text-ink pt-2">2. How We Use Your Information</h3>
            <p>
              Your personal information is used strictly for:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Processing, verifying, and dispatching orders via trusted courier partners.</li>
              <li>Personalized WhatsApp order confirmations and delivery status updates.</li>
              <li>Responding to custom bridal inquiries and styling appointments.</li>
              <li>Improving boutique services and preventing fraudulent activities.</li>
            </ul>

            <h3 className="font-serif text-base font-bold text-ink pt-2">3. Payment & Security</h3>
            <p>
              Muskan Collection operates on a manual confirmation model (Cash on Delivery or direct bank/UPI verification handled securely by our boutique). We do not store credit card or net banking numbers on our servers.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">4. Third-Party Sharing</h3>
            <p>
              We never sell or rent your personal information to third-party marketing companies. Personal data is shared exclusively with registered logistics partners (such as BlueDart, Delhivery) strictly to fulfill your delivery.
            </p>

            <h3 className="font-serif text-base font-bold text-ink pt-2">5. Contact Our Privacy Team</h3>
            <p>
              If you have any questions or wish to update or delete your information from our records, please reach out to us at <a href="mailto:contact@muskancollection.com" className="text-burgundy font-medium underline">contact@muskancollection.com</a> or call +91 98765 43210.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
