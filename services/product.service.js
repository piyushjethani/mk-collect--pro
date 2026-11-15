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

export const getNewArrivals = async (limit = 8) => {
  const res = await api.get(`/products?isNew=true&limit=${limit}`);
  return res.data;
};

export const getTrendingProducts = async (limit = 8) => {
  const res = await api.get(`/products?isTrending=true&limit=${limit}`);
  return res.data;
};
