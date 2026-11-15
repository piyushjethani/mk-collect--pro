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

export const checkDeliveryPincode = async (pincode) => {
  const res = await api.get(`/delivery/check?pincode=${pincode}`);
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
