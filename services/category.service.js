import api from './api';

export const getCategories = async (all = false) => {
  const res = await api.get(`/categories${all ? '?all=true' : ''}`);
  return res.data;
};

export const getCategoryBySlug = async (slug) => {
  const res = await api.get(`/categories/${slug}`);
  return res.data;
};

export const getSubcategories = async (categoryId) => {
  const query = categoryId ? `?categoryId=${categoryId}` : '';
  const res = await api.get(`/subcategories${query}`);
  return res.data;
};
