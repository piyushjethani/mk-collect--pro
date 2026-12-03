'use client';

import { useState, useEffect, useCallback } from 'react';
import { Download, Eye, Loader2, Mail, RefreshCw } from 'lucide-react';
import {
  downloadCustomerInvoicePdf,
  getCustomerOrderInvoice,
  resendCustomerInvoiceEmail,
} from '@/services/invoice.service';
import InvoicePreviewModal from './InvoicePreviewModal';
import { toast } from 'sonner';

const CONFIRMED_STATUSES = new Set(['CONFIRMED', 'PROCESSING', 'DISPATCHED', 'DELIVERED']);

export default function DownloadInvoiceButton({ order, showEmailAction = false }) {
  const [invoiceMeta, setInvoiceMeta] = useState(order?.invoice || null);
  const [creditNoteMeta, setCreditNoteMeta] = useState(order?.creditNote || null);
  const [fullPreviewData, setFullPreviewData] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [downloading, setDownloading] = useState(false);
  const [resending, setResending] = useState(false);
  const [pollingTimedOut, setPollingTimedOut] = useState(false);

  const shouldHaveInvoice =
    CONFIRMED_STATUSES.has(order?.status) ||
    String(order?.paymentStatus || '').toUpperCase() === 'PAID';

  const fetchMeta = useCallback(async () => {
    try {
      const data = await getCustomerOrderInvoice(order.orderNumber);
      if (data?.invoice) {
        setInvoiceMeta(data.invoice);
        setCreditNoteMeta(data.creditNote || null);
        setFullPreviewData(data);
        return true;
      }
    } catch {
      // 404 while generating
    }
    return false;
  }, [order.orderNumber]);

  // Poll up to ~1 minute (15 x 4s) if confirmed but invoice still generating
  useEffect(() => {
    if (invoiceMeta || !shouldHaveInvoice) return;

    let attempts = 0;
    let active = true;
    setPollingTimedOut(false);

    const runCheck = async () => {
      attempts += 1;
      const found = await fetchMeta();
      if (!active || found) return;
      if (attempts >= 15) {
        setPollingTimedOut(true);
        return;
      }
    };

    runCheck();
    const timer = setInterval(async () => {
      if (!active || attempts >= 15) {
        clearInterval(timer);
        return;
      }
      await runCheck();
    }, 4000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [invoiceMeta, shouldHaveInvoice, fetchMeta]);

  if (!invoiceMeta && !shouldHaveInvoice) {
    return null;
  }

  // Generating / Retry state
  if (!invoiceMeta && shouldHaveInvoice) {
    return pollingTimedOut ? (
      <button
        type="button"
        onClick={() => {
          setPollingTimedOut(false);
          fetchMeta();
        }}
        className="min-h-[40px] px-4 py-2 rounded-lg border border-[var(--text-heading-sub)]/60 text-xs font-semibold text-[var(--text-heading-sub)] hover:bg-[var(--surface-raised)] transition-all duration-200 inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
      >
        <RefreshCw className="w-3.5 h-3.5 text-[var(--gold)]" />
        <span>Check Invoice Status</span>
      </button>
    ) : (
      <span className="min-h-[40px] px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-2">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--gold)]" />
        <span>Generating invoice...</span>
      </span>
    );
  }

  const handleDownload = async (type = 'invoice') => {
    setDownloading(true);
    try {
      const targetNum =
        type === 'credit-note' && creditNoteMeta
          ? creditNoteMeta.creditNoteNumber
          : invoiceMeta.invoiceNumber;
      await downloadCustomerInvoicePdf(invoiceMeta.id, targetNum, type);
      toast.success(
        type === 'credit-note' ? 'Credit Note PDF downloaded.' : 'Tax Invoice PDF downloaded.'
      );
    } catch (err) {
      toast.error(err?.message || 'Could not download invoice, please try again');
    } finally {
      setDownloading(false);
    }
  };

  const handleOpenPreview = async () => {
    if (!fullPreviewData) {
      await fetchMeta();
    }
    setPreviewOpen(true);
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await resendCustomerInvoiceEmail(invoiceMeta.id);
      toast.success(res?.message || 'Invoice sent to your email.');
    } catch (err) {
      toast.error(err?.message || 'Unable to resend invoice email right now.');
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleDownload('invoice')}
          disabled={downloading}
          aria-label={`Download invoice for order ${order.orderNumber}`}
          className="min-h-[40px] px-4 py-2 rounded-lg border border-[var(--text-heading-sub)]/60 bg-transparent text-[var(--text-heading-sub)] hover:bg-[var(--surface-raised)] hover:border-[var(--gold)] text-xs font-semibold transition-all duration-200 inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[var(--gold)]" />
          ) : (
            <Download className="w-4 h-4 text-[var(--gold)]" />
          )}
          <span>Download Invoice</span>
        </button>

        {creditNoteMeta && (
          <button
            type="button"
            onClick={() => handleDownload('credit-note')}
            disabled={downloading}
            aria-label={`Download credit note for order ${order.orderNumber}`}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[var(--danger-text)]/40 text-xs font-semibold text-[var(--danger-text)] hover:bg-[var(--danger-bg)] transition-colors inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Credit Note</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleOpenPreview}
          aria-label={`Preview invoice for order ${order.orderNumber}`}
          className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-heading)] hover:bg-[var(--surface-raised)] transition-colors inline-flex items-center gap-1.5"
        >
          <Eye className="w-3.5 h-3.5 text-[var(--gold)]" />
          <span>View Invoice</span>
        </button>

        {showEmailAction && (
          <button
            type="button"
            disabled={resending}
            onClick={handleResend}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-heading)] hover:bg-[var(--surface-raised)] transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            {resending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--gold)]" />
            ) : (
              <Mail className="w-3.5 h-3.5 text-[var(--gold)]" />
            )}
            <span>Resend invoice to my email</span>
          </button>
        )}
      </div>

      <InvoicePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        invoice={fullPreviewData?.invoice}
        creditNote={fullPreviewData?.creditNote}
        storeSettings={fullPreviewData?.storeSettings}
        onDownloadPdf={(type) => handleDownload(type || 'invoice')}
        downloading={downloading}
      />
    </>
  );
}
