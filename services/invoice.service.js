import api from './api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function downloadBinaryFile(endpoint, fallbackFilename) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!res.ok) {
    let msg = 'Could not download invoice, please try again';
    try {
      const json = await res.json();
      if (json?.message) msg = json.message;
    } catch {
      // ignore JSON parse error on binary error
    }
    throw new Error(msg);
  }

  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || fallbackFilename;

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
  return filename;
}

// Customer Invoice APIs
export const getCustomerOrderInvoice = async (orderIdOrNumber) => {
  const res = await api.get(`/invoices/order/${encodeURIComponent(orderIdOrNumber)}`);
  return res.data;
};

export const downloadCustomerInvoicePdf = async (invoiceId, invoiceNumber, type = 'invoice') => {
  const safeName = String(invoiceNumber || invoiceId).replace(/[^a-zA-Z0-9._-]/g, '-');
  const qs = type === 'credit-note' ? '?type=credit-note' : '';
  const prefix = type === 'credit-note' ? 'CreditNote' : 'Invoice';
  return downloadBinaryFile(`/invoices/${invoiceId}/download${qs}`, `${prefix}-${safeName}.pdf`);
};

export const resendCustomerInvoiceEmail = async (invoiceId) => {
  const res = await api.post(`/invoices/${invoiceId}/resend`);
  return res;
};

// Admin Invoice APIs
export const getAdminInvoices = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.set(k, v);
  });
  const res = await api.get(`/admin/invoices?${query.toString()}`);
  return res;
};

export const getAdminInvoiceDetail = async (idOrOrderId) => {
  const res = await api.get(`/admin/invoices/${encodeURIComponent(idOrOrderId)}`);
  return res.data;
};

export const downloadAdminInvoicePdf = async (invoiceId, invoiceNumber, type = 'invoice') => {
  const safeName = String(invoiceNumber || invoiceId).replace(/[^a-zA-Z0-9._-]/g, '-');
  const qs = type === 'credit-note' ? '?type=credit-note' : '';
  const prefix = type === 'credit-note' ? 'CreditNote' : 'Invoice';
  return downloadBinaryFile(`/admin/invoices/${invoiceId}/download${qs}`, `${prefix}-${safeName}.pdf`);
};

export const resendAdminInvoiceEmail = async (invoiceId) => {
  const res = await api.post(`/admin/invoices/${invoiceId}/resend`);
  return res;
};

export const generateAdminOrderInvoice = async (orderId) => {
  const res = await api.post(`/admin/invoices/order/${encodeURIComponent(orderId)}/generate`);
  return res.data;
};

// Admin Store GST Settings APIs
export const getAdminStoreSettings = async () => {
  const res = await api.get('/admin/store-settings');
  return res.data;
};

export const updateAdminStoreSettings = async (payload) => {
  const res = await api.put('/admin/store-settings', payload);
  return res.data;
};

export const uploadAdminStoreAsset = async (kind, file) => {
  const formData = new FormData();
  formData.append('kind', kind);
  formData.append('file', file);
  const res = await api.post('/admin/store-settings/upload-asset', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};
