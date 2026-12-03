import api from './api';
import { setSessionFlagCookie } from './customer-auth.service';

// Addresses
export const getAddresses = async () => {
  const res = await api.get('/customer-account/addresses');
  return res.data;
};

export const createAddress = async (payload) => {
  const res = await api.post('/customer-account/addresses', payload);
  return res.data;
};

export const updateAddress = async (id, payload) => {
  const res = await api.patch(`/customer-account/addresses/${id}`, payload);
  return res.data;
};

export const deleteAddress = async (id) => {
  return api.delete(`/customer-account/addresses/${id}`);
};

// Orders & Cancellations
export const getAccountOrders = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.filter) query.set('filter', params.filter);
  if (params.search) query.set('search', params.search);
  const qs = query.toString();
  const res = await api.get(`/customer-account/orders${qs ? `?${qs}` : ''}`);
  return res.data;
};

export const getAccountOrderDetail = async (orderNumber) => {
  const res = await api.get(`/customer-account/orders/${encodeURIComponent(orderNumber)}`);
  return res.data;
};

export const cancelAccountOrder = async (orderNumber, payload) => {
  const res = await api.post(`/customer-account/orders/${encodeURIComponent(orderNumber)}/cancel`, payload);
  return res.data;
};

// Wishlist
export const getAccountWishlist = async () => {
  const res = await api.get('/customer-account/wishlist');
  return res.data;
};

export const addWishlistItemApi = async (productId) => {
  const res = await api.post('/customer-account/wishlist', { productId });
  return res.data;
};

export const syncWishlistApi = async (productIds = []) => {
  const res = await api.post('/customer-account/wishlist/sync', { productIds });
  return res.data;
};

export const removeWishlistItemApi = async (productId) => {
  const res = await api.delete(`/customer-account/wishlist/${productId}`);
  return res.data;
};

// COD Refund Account
export const getRefundAccount = async () => {
  const res = await api.get('/customer-account/refund-account');
  return res.data;
};

export const saveRefundAccount = async (payload) => {
  const res = await api.put('/customer-account/refund-account', payload);
  return res.data;
};

export const removeRefundAccount = async () => {
  return api.delete('/customer-account/refund-account');
};

export const lookupBankByIfsc = async (ifscCode) => {
  const res = await api.get(`/customer-account/ifsc/${encodeURIComponent(ifscCode)}`);
  return res.data;
};

// Settings & Account Deletion
export const updateAccountSettings = async (payload) => {
  const res = await api.patch('/customer-account/settings', payload);
  return res.data;
};

export const deleteCustomerAccountApi = async (payload) => {
  const res = await api.delete('/customer-account/account', { data: payload });
  setSessionFlagCookie(false);
  return res;
};
