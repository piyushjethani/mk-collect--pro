'use client';

import { useState, useEffect } from 'react';
import {
  Settings,
  Store,
  Phone,
  MapPin,
  Truck,
  Share2,
  Save,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { getShopSettings, updateShopSettings } from '@/services/admin.service';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    shopName: '',
    founderName: '',
    tagline: '',
    sinceYear: '',
    phone: '',
    alternatePhone: '',
    whatsappNumber: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    googleMapsEmbedUrl: '',
    googleMapsDirectionsUrl: '',
    announcementText: '',
    announcementActive: true,
    freeShippingThreshold: '25000',
    standardShippingCharge: '250',
    instagramUrl: '',
    facebookUrl: '',
    youtubeUrl: '',
    pinterestUrl: '',
    footerAboutText: '',
  });

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await getShopSettings();
      const s = res.data || res;
      if (s) {
        setForm({
          shopName: s.shopName || '',
          founderName: s.founderName || '',
          tagline: s.tagline || '',
          sinceYear: s.sinceYear || '',
          phone: s.phone || '',
          alternatePhone: s.alternatePhone || '',
          whatsappNumber: s.whatsappNumber || '',
          email: s.email || '',
          address: s.address || '',
          city: s.city || '',
          state: s.state || '',
          pincode: s.pincode || '',
          googleMapsEmbedUrl: s.googleMapsEmbedUrl || '',
          googleMapsDirectionsUrl: s.googleMapsDirectionsUrl || '',
          announcementText: s.announcementText || '',
          announcementActive: s.announcementActive !== false,
          freeShippingThreshold: s.freeShippingThreshold ? s.freeShippingThreshold.toString() : '25000',
          standardShippingCharge: s.standardShippingCharge ? s.standardShippingCharge.toString() : '250',
          instagramUrl: s.instagramUrl || '',
          facebookUrl: s.facebookUrl || '',
          youtubeUrl: s.youtubeUrl || '',
          pinterestUrl: s.pinterestUrl || '',
          footerAboutText: s.footerAboutText || '',
        });
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load store settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        freeShippingThreshold: parseFloat(form.freeShippingThreshold) || 25000,
        standardShippingCharge: parseFloat(form.standardShippingCharge) || 250,
      };

      await updateShopSettings(payload);
      toast.success('Boutique settings saved successfully');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-rose-light p-12 text-center text-sm text-[var(--text-muted)]">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-burgundy" />
        Loading boutique settings...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-burgundy">
            Storefront Settings & Details
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Configure boutique brand info, WhatsApp helpline, delivery charges, and store locations.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-burgundy hover:bg-deep-rose rounded-lg shadow-xs transition"
        >
          {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save All Settings'}
        </button>
      </div>

      {/* Grid of Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 1: Boutique Identity */}
        <div className="bg-white p-5 rounded-xl border border-rose-light shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-rose-light">
            <Store className="w-4 h-4 text-burgundy" />
            <h2 className="font-serif text-base font-bold text-ink">Boutique Identity</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Boutique Name</label>
              <input
                type="text"
                name="shopName"
                value={form.shopName}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Founder Name</label>
              <input
                type="text"
                name="founderName"
                value={form.founderName}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Tagline</label>
              <input
                type="text"
                name="tagline"
                value={form.tagline}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Since Year</label>
              <input
                type="text"
                name="sinceYear"
                value={form.sinceYear}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
              Footer About Description
            </label>
            <textarea
              rows={3}
              name="footerAboutText"
              value={form.footerAboutText}
              onChange={handleChange}
              placeholder="Muskan Collection offers curated luxury bridal couture and festive attire..."
              className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
            />
          </div>
        </div>

        {/* Section 2: Contact & Concierge */}
        <div className="bg-white p-5 rounded-xl border border-rose-light shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-rose-light">
            <Phone className="w-4 h-4 text-burgundy" />
            <h2 className="font-serif text-base font-bold text-ink">Contact & WhatsApp Concierge</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                WhatsApp Number *
              </label>
              <input
                type="text"
                name="whatsappNumber"
                value={form.whatsappNumber}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy font-mono"
              />
              <span className="text-xs text-[var(--text-muted)]">Used for &quot;Enquire on WhatsApp&quot; buttons</span>
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Support Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Primary Phone</label>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Alternate / Landline
              </label>
              <input
                type="text"
                name="alternatePhone"
                value={form.alternatePhone}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Shipping & Announcement */}
        <div className="bg-white p-5 rounded-xl border border-rose-light shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-rose-light">
            <Truck className="w-4 h-4 text-burgundy" />
            <h2 className="font-serif text-base font-bold text-ink">Shipping & Announcements</h2>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
              Top Announcement Bar Text
            </label>
            <input
              type="text"
              name="announcementText"
              value={form.announcementText}
              onChange={handleChange}
              className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
            />
            <div className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="announcementActive"
                name="announcementActive"
                checked={form.announcementActive}
                onChange={handleChange}
                className="w-4 h-4 text-burgundy accent-burgundy rounded"
              />
              <label htmlFor="announcementActive" className="text-xs text-[var(--text-secondary)] font-medium">
                Show announcement ticker at top of website
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Free Shipping Above (₹)
              </label>
              <input
                type="number"
                name="freeShippingThreshold"
                value={form.freeShippingThreshold}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Standard Shipping Fee (₹)
              </label>
              <input
                type="number"
                name="standardShippingCharge"
                value={form.standardShippingCharge}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Physical Boutique & Google Maps */}
        <div className="bg-white p-5 rounded-xl border border-rose-light shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-rose-light">
            <MapPin className="w-4 h-4 text-burgundy" />
            <h2 className="font-serif text-base font-bold text-ink">Store Address & Maps</h2>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
              Boutique Address
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">City</label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">State</label>
              <input
                type="text"
                name="state"
                value={form.state}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">PIN Code</label>
              <input
                type="text"
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
              Google Maps Directions Link
            </label>
            <input
              type="text"
              name="googleMapsDirectionsUrl"
              value={form.googleMapsDirectionsUrl}
              onChange={handleChange}
              placeholder="https://maps.google.com/?q=..."
              className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
            />
          </div>
        </div>

        {/* Section 5: Social Media Profiles */}
        <div className="bg-white p-5 rounded-xl border border-rose-light shadow-xs space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2 pb-3 border-b border-rose-light">
            <Share2 className="w-4 h-4 text-burgundy" />
            <h2 className="font-serif text-base font-bold text-ink">Social Media Profiles</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Instagram URL</label>
              <input
                type="text"
                name="instagramUrl"
                value={form.instagramUrl}
                onChange={handleChange}
                placeholder="https://instagram.com/muskancollection"
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Facebook URL</label>
              <input
                type="text"
                name="facebookUrl"
                value={form.facebookUrl}
                onChange={handleChange}
                placeholder="https://facebook.com/muskancollection"
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">YouTube URL</label>
              <input
                type="text"
                name="youtubeUrl"
                value={form.youtubeUrl}
                onChange={handleChange}
                placeholder="https://youtube.com/@muskancollection"
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Pinterest URL</label>
              <input
                type="text"
                name="pinterestUrl"
                value={form.pinterestUrl}
                onChange={handleChange}
                placeholder="https://pinterest.com/muskancollection"
                className="w-full text-xs px-3 py-2 border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
