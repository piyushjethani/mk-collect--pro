'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  FileText,
  Download,
  Eye,
  Mail,
  Save,
  Upload,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import {
  getAdminInvoices,
  getAdminInvoiceDetail,
  downloadAdminInvoicePdf,
  resendAdminInvoiceEmail,
  getAdminStoreSettings,
  updateAdminStoreSettings,
  uploadAdminStoreAsset,
} from '@/services/invoice.service';
import InvoicePreviewModal from '@/components/invoice/InvoicePreviewModal';
import { toast } from 'sonner';

const EMAIL_FILTERS = ['ALL', 'SENT', 'PENDING', 'FAILED'];

function formatPaise(paise) {
  return `₹${(Number(paise || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminInvoiceSettingsPage() {
  const [activeTab, setActiveTab] = useState('ledger');

  // Store GST Settings State
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState('');
  const [currentFY, setCurrentFY] = useState('');
  const [form, setForm] = useState({
    businessName: 'MUSKAN COLLECTION',
    address: 'Shop No. 13 & 26, D Plaza, Azad Chowk',
    city: 'Bhilwara',
    pincode: '311001',
    gstin: '08AFIPJ8349C1ZC',
    state: 'Rajasthan',
    stateCode: '08',
    phone1: '98293-56967',
    phone2: '92146-33654',
    logoPath: '',
    signaturePath: '',
    invoicePrefix: 'MC',
    invoiceTerms:
      'Goods once sold will not be exchanged unless found with manufacturing defect before use.\nAll subject to Bhilwara jurisdiction only.\nE&OE',
    lastNumber: 3004,
  });

  // Ledger State
  const [invoices, setInvoices] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loadingLedger, setLoadingLedger] = useState(true);
  const [search, setSearch] = useState('');
  const [emailFilter, setEmailFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  // Modal & Action State
  const [previewData, setPreviewData] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [resendingId, setResendingId] = useState(null);

  const loadSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const data = await getAdminStoreSettings();
      const s = data?.storeSettings || {};
      setCurrentFY(data?.currentFinancialYear || '');
      setForm({
        businessName: s.businessName || 'MUSKAN COLLECTION',
        address: s.address || '',
        city: s.city || 'Bhilwara',
        pincode: s.pincode || '311001',
        gstin: s.gstin || '',
        state: s.state || 'Rajasthan',
        stateCode: s.stateCode || '08',
        phone1: s.phone1 || '',
        phone2: s.phone2 || '',
        logoPath: s.logoPath || '',
        signaturePath: s.signaturePath || '',
        invoicePrefix: s.invoicePrefix || 'MC',
        invoiceTerms: s.invoiceTerms || '',
        lastNumber: Number(data?.counter?.lastNumber ?? 3004),
      });
    } catch (err) {
      toast.error(err?.message || 'Failed to load GST store settings');
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  const loadInvoices = useCallback(async () => {
    setLoadingLedger(true);
    try {
      const res = await getAdminInvoices({
        page,
        limit: 15,
        search: search.trim() || undefined,
        emailStatus: emailFilter === 'ALL' ? undefined : emailFilter,
      });
      setInvoices(res?.data?.invoices || []);
      setMeta(res?.meta || { total: 0, page: 1, limit: 15, totalPages: 1 });
    } catch (err) {
      toast.error(err?.message || 'Failed to load GST invoices ledger');
    } finally {
      setLoadingLedger(false);
    }
  }, [page, search, emailFilter]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await updateAdminStoreSettings({
        ...form,
        lastNumber: Number(form.lastNumber) || 0,
      });
      toast.success('GST invoice profile & counter updated');
      loadSettings();
    } catch (err) {
      toast.error(err?.message || 'Failed to update GST store settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAssetUpload = async (kind, file) => {
    if (!file) return;
    setUploadingAsset(kind);
    try {
      const data = await uploadAdminStoreAsset(kind, file);
      setForm((prev) => ({
        ...prev,
        logoPath: data?.storeSettings?.logoPath ?? prev.logoPath,
        signaturePath: data?.storeSettings?.signaturePath ?? prev.signaturePath,
      }));
      toast.success(`${kind === 'signature' ? 'Signature' : 'Invoice logo'} updated`);
    } catch (err) {
      toast.error(err?.message || 'Failed to upload image');
    } finally {
      setUploadingAsset('');
    }
  };

  const handleView = async (id) => {
    try {
      const data = await getAdminInvoiceDetail(id);
      setPreviewData(data);
    } catch (err) {
      toast.error(err?.message || 'Could not load invoice preview');
    }
  };

  const handleDownload = async (id, number, type = 'invoice') => {
    setDownloadingId(id);
    try {
      await downloadAdminInvoicePdf(id, number, type);
      toast.success(type === 'credit-note' ? 'Credit Note PDF downloaded' : 'Invoice PDF downloaded');
    } catch (err) {
      toast.error(err?.message || 'Could not download PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleResend = async (id) => {
    setResendingId(id);
    try {
      await resendAdminInvoiceEmail(id);
      toast.success('Invoice email sent to customer');
      loadInvoices();
    } catch (err) {
      toast.error(err?.message || 'Could not resend email');
    } finally {
      setResendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-rose-light p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-rose-gold">
            GST Compliance & Billing
          </span>
          <h1 className="font-serif text-2xl font-bold text-burgundy mt-0.5">
            GST Tax Invoices & Store Settings
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Manage automated GST Tax Invoices, FY sequential numbering ({currentFY || 'Current FY'}),
            shop GSTIN details, and signatory assets.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-blush/20 p-1 rounded-xl border border-rose-light self-start">
          <button
            type="button"
            onClick={() => setActiveTab('ledger')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'ledger'
                ? 'bg-burgundy text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-burgundy'
            }`}
          >
            Invoices Ledger ({meta.total})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'settings'
                ? 'bg-burgundy text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-burgundy'
            }`}
          >
            Store GST Details
          </button>
        </div>
      </div>

      {/* TAB 1: LEDGER */}
      {activeTab === 'ledger' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white rounded-2xl border border-rose-light p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {EMAIL_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setEmailFilter(st);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    emailFilter === st
                      ? 'bg-burgundy text-white'
                      : 'bg-blush/30 text-[var(--text-secondary)] hover:bg-rose-light'
                  }`}
                >
                  {st === 'ALL' ? 'All Emails' : `Email: ${st}`}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Invoice #, Order #, or Customer..."
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-rose-light shadow-sm overflow-hidden">
            {loadingLedger ? (
              <div className="py-16 text-center">
                <Loader2 className="w-7 h-7 animate-spin text-burgundy mx-auto mb-2" />
                <p className="text-xs text-[var(--text-secondary)]">Loading GST invoices...</p>
              </div>
            ) : invoices.length === 0 ? (
              <div className="py-16 text-center space-y-2">
                <FileText className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
                <h3 className="font-serif text-base font-bold text-burgundy">No Invoices Found</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Confirmed orders automatically generate sequential GST Tax Invoices here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-blush/30 border-b border-rose-light text-[var(--text-secondary)] uppercase font-semibold tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Invoice #</th>
                      <th className="py-3 px-4">Order #</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">GST Included</th>
                      <th className="py-3 px-4">Net Amount</th>
                      <th className="py-3 px-4">Email Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-light/40">
                    {invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-blush/15 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-burgundy block">
                            {inv.invoiceNumber}
                          </span>
                          {inv.creditNote && (
                            <span className="text-[11px] font-semibold text-amber-700">
                              CN: {inv.creditNote.creditNoteNumber}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <Link
                            href="/admin/dashboard/orders"
                            className="inline-flex items-center gap-1 text-burgundy hover:underline font-semibold"
                          >
                            #{inv.order?.orderNumber || inv.orderNumber}
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </td>
                        <td className="py-3 px-4 text-[var(--text-secondary)]">
                          {new Date(inv.invoiceDate).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-ink">{inv.customerName}</div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {inv.customerState} ({inv.customerStateCode})
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[var(--text-secondary)]">
                          {formatPaise(inv.gstTotalPaise)}
                        </td>
                        <td className="py-3 px-4 font-bold text-burgundy">
                          {formatPaise(inv.netAmountPaise)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                              inv.emailStatus === 'SENT'
                                ? 'bg-emerald-500/15 text-emerald-600'
                                : inv.emailStatus === 'FAILED'
                                ? 'bg-red-500/15 text-red-500'
                                : 'bg-amber-500/15 text-amber-600'
                            }`}
                          >
                            {inv.emailStatus === 'SENT' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <AlertCircle className="w-3 h-3" />
                            )}
                            {inv.emailStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleView(inv.id)}
                              className="px-2.5 py-1.5 rounded-lg border border-rose-light text-xs font-semibold text-burgundy hover:bg-blush/30 inline-flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownload(inv.id, inv.invoiceNumber, 'invoice')}
                              disabled={downloadingId === inv.id}
                              className="px-2.5 py-1.5 rounded-lg bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold inline-flex items-center gap-1"
                            >
                              {downloadingId === inv.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Download className="w-3.5 h-3.5" />
                              )}
                              PDF
                            </button>
                            <button
                              type="button"
                              onClick={() => handleResend(inv.id)}
                              disabled={resendingId === inv.id}
                              className="px-2.5 py-1.5 rounded-lg border border-rose-light text-xs font-semibold text-[var(--text-primary)] hover:border-burgundy inline-flex items-center gap-1"
                              title="Resend invoice PDF by email"
                            >
                              {resendingId === inv.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Mail className="w-3.5 h-3.5" />
                              )}
                              Send
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div className="px-4 py-3 border-t border-rose-light flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">
                  Page {meta.page} of {meta.totalPages} ({meta.total} invoices)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-rose-light disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={page >= meta.totalPages}
                    onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-rose-light disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STORE GST SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-2xl border border-rose-light p-6 shadow-sm space-y-6"
        >
          {loadingSettings ? (
            <div className="py-12 text-center">
              <Loader2 className="w-7 h-7 animate-spin text-burgundy mx-auto" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Business Legal / Trade Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    GSTIN (15-Character)
                  </label>
                  <input
                    type="text"
                    required
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-mono uppercase"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      Home State
                    </label>
                    <input
                      type="text"
                      required
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      State Code
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={2}
                      value={form.stateCode}
                      onChange={(e) => setForm({ ...form, stateCode: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Shop Address
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      Pincode
                    </label>
                    <input
                      type="text"
                      required
                      value={form.pincode}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Primary Telephone
                  </label>
                  <input
                    type="text"
                    value={form.phone1}
                    onChange={(e) => setForm({ ...form, phone1: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Secondary Telephone
                  </label>
                  <input
                    type="text"
                    value={form.phone2}
                    onChange={(e) => setForm({ ...form, phone2: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      Invoice Prefix
                    </label>
                    <input
                      type="text"
                      maxLength={8}
                      value={form.invoicePrefix}
                      onChange={(e) =>
                        setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })
                      }
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      Last Seq # ({currentFY || 'FY'})
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.lastNumber}
                      onChange={(e) => setForm({ ...form, lastNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Invoice Terms & Jurisdiction (One line per bullet)
                </label>
                <textarea
                  rows={4}
                  value={form.invoiceTerms}
                  onChange={(e) => setForm({ ...form, invoiceTerms: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>

              {/* Brand Assets Upload */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-rose-light/60">
                <div className="p-4 rounded-xl border border-rose-light/70 bg-blush/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-burgundy">Invoice Header Logo</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {form.logoPath || 'Using default brand logo'}
                      </p>
                    </div>
                    <label className="cursor-pointer px-3 py-1.5 rounded-lg border border-burgundy/40 text-xs font-bold text-burgundy hover:bg-burgundy hover:text-white transition-colors inline-flex items-center gap-1.5">
                      {uploadingAsset === 'logo' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      Upload Logo
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => handleAssetUpload('logo', e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-rose-light/70 bg-blush/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-burgundy">Authorised Signatory Stamp/Signature</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {form.signaturePath || 'Optional PNG/JPG signature image'}
                      </p>
                    </div>
                    <label className="cursor-pointer px-3 py-1.5 rounded-lg border border-burgundy/40 text-xs font-bold text-burgundy hover:bg-burgundy hover:text-white transition-colors inline-flex items-center gap-1.5">
                      {uploadingAsset === 'signature' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      Upload Signature
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => handleAssetUpload('signature', e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-2.5 rounded-xl bg-burgundy hover:bg-deep-rose text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors disabled:opacity-60"
                >
                  {savingSettings ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save GST Store Settings
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Preview Modal */}
      {previewData?.invoice && (
        <InvoicePreviewModal
          isOpen={Boolean(previewData)}
          onClose={() => setPreviewData(null)}
          invoice={previewData.invoice}
          creditNote={previewData.creditNote}
          storeSettings={previewData.storeSettings}
          onDownloadPdf={(type) => {
            if (type === 'credit-note') {
              handleDownload(
                previewData.invoice.id,
                previewData.creditNote?.creditNoteNumber,
                'credit-note'
              );
            } else {
              handleDownload(
                previewData.invoice.id,
                previewData.invoice.invoiceNumber,
                'invoice'
              );
            }
          }}
          downloading={downloadingId === previewData.invoice.id}
        />
      )}
    </div>
  );
}
