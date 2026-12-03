'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.message.trim()) {
      toast.error('Please fill in your name, contact phone, and message.');
      return;
    }

    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${apiUrl}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to submit enquiry');
      }

      setSubmitted(true);
      toast.success('Your enquiry has been received! We will connect with you shortly.');
      setFormData({ name: '', phone: '', email: '', message: '' });
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Could not submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-offwhite min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-[var(--text-muted)] mb-6 flex items-center gap-1.5 font-medium">
          <Link href="/" className="hover:text-[var(--text-primary)] transition">Home</Link>
          <span>/</span>
          <span className="text-burgundy font-semibold">Contact Us</span>
        </nav>

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-px w-8 sm:w-12 bg-champagne" />
            <span className="text-xs font-semibold tracking-widest uppercase text-champagne">
              Personalized Boutique Service
            </span>
            <span className="h-px w-8 sm:w-12 bg-champagne" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-burgundy">
            Visit Our Boutique or Get in Touch
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mt-3 leading-relaxed">
            Whether you are planning bridal trousseau selections, need custom sizing, or have queries regarding Pan-India shipping, our concierge team is at your service.
          </p>
        </div>

        {/* Main Grid: Info + Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Left Column: Contact Cards */}
          <div className="lg:col-span-5 space-y-6">
            {/* Boutique Profile Card */}
            <div className="bg-white p-6 rounded-2xl border border-rose-light shadow-xs space-y-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-champagne flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Trusted Boutique Since 2002
                </span>
                <h2 className="font-serif text-2xl font-bold text-burgundy mt-1">Muskan Collection</h2>
                <p className="text-xs text-[var(--text-muted)] font-medium mt-0.5">Founder: Piyush Jethani</p>
              </div>

              <div className="space-y-4 text-xs text-[var(--text-secondary)]">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blush/60 text-burgundy shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-ink font-semibold">Boutique Address</strong>
                    <span>Shop N, 13 D, Azad Chowk Rd, Azad Chowk, Bhopal Ganj, Bhilwara, Rajasthan 311001, India</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blush/60 text-burgundy shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-ink font-semibold">Phone Inquiries</strong>
                    <span className="font-mono">+91 9216456967 / +91 98293 56967</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blush/60 text-burgundy shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-ink font-semibold">Customer Support</strong>
                    <span>contact@muskancollection.com</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blush/60 text-burgundy shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-ink font-semibold">Opening Hours</strong>
                    <span>Monday – Sunday: 10:30 AM – 8:30 PM (IST)</span>
                  </div>
                </div>
              </div>

              {/* 1-Click WhatsApp Button */}
              <div className="pt-2">
                <a
                  href={`https://wa.me/919829356967?text=${encodeURIComponent(
                    'Namaste! I would like to enquire about bridal couture outfits and boutique appointments.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat with Concierge on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Customer Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-light shadow-xs">
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-burgundy mb-2">
                Send Us a Message
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mb-6">
                Fill in your details below and our styling team will contact you directly via phone or WhatsApp.
              </p>

              {submitted ? (
                <div className="p-8 text-center bg-blush/30 rounded-xl border border-rose-light space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="font-serif text-lg font-bold text-ink">Thank You!</h4>
                  <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                    Your request has been received by Piyush Jethani and the Muskan Collection team. We will reach out to you within a few hours.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-4 px-4 py-2 bg-burgundy text-white text-xs font-semibold rounded-lg hover:bg-deep-rose transition"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ananya Mehra"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                        Mobile Number * (for WhatsApp/Call)
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 9876543210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. ananya@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                      Your Message or Bridal Inquiry *
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Tell us about the outfit you are looking for, wedding date, or custom sizing requirements..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-6 bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold rounded-lg shadow-xs transition flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Submitting...' : 'Send Enquiry'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Google Maps Section */}
        <div className="bg-white rounded-2xl border border-rose-light shadow-xs overflow-hidden">
          <div className="p-4 sm:p-6 bg-offwhite border-b border-rose-light flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-bold text-burgundy">Find Us in Bhilwara</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Shop N, 13 D, Azad Chowk Rd, Azad Chowk, Bhopal Ganj, Bhilwara, Rajasthan 311001
              </p>
            </div>
            <a
              href="https://maps.app.goo.gl/GLE5Yd1Ask1x53zZA"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-rose-light text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg text-xs font-semibold shadow-2xs hover:bg-blush/30 transition"
            >
              <span>Get Directions</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="w-full h-80 sm:h-96 bg-[var(--bg2)]">
            <iframe
              title="Muskan Collection Boutique Location"
              src="https://www.google.com/maps?q=Muskan+Collection+Azad+Chowk+Bhopal+Ganj+Bhilwara+Rajasthan+311001&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
