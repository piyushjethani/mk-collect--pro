import api from './api';

export const getProducts = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const res = await api.get(`/products?${query.toString()}`);
  return res;
};

export const getProductBySlug = async (slug) => {
  const res = await api.get(`/products/${slug}`);
  return res.data;
};

export const getProductFacets = async (category) => {
  const query = category ? `?category=${category}` : '';
  const res = await api.get(`/products/facets${query}`);
  return res.data;
};

export const getSearchSuggestions = async (q) => {
  const res = await api.get(`/products/search-suggestions?q=${encodeURIComponent(q)}`);
  return res.data;
};

export const checkDeliveryPincode = async (pincode, { subtotal = 0, paymentMethod = 'ONLINE' } = {}) => {
  const query = new URLSearchParams({ pincode });
  if (subtotal) query.append('subtotal', String(subtotal));
  if (paymentMethod) query.append('paymentMethod', paymentMethod);
  const res = await api.get(`/delivery/check?${query.toString()}`);
  return res.data;
};

export const calculateShippingRate = async ({ pincode, subtotal = 0, paymentMethod = 'ONLINE', weightKg = 1.2 }) => {
  const res = await api.post('/delivery/calculate-rate', {
    pincode,
    subtotal: Number(subtotal),
    paymentMethod,
    weightKg,
  });
  return res.data;
};

export const getNewArrivals = async (limit = 8) => {
  const res = await api.get(`/products?isNew=true&limit=${limit}`);
  return res.data;
};

export const getTrendingProducts = async (limit = 8) => {
  const res = await api.get(`/products?isTrending=true&limit=${limit}`);
  return res.data;
};
