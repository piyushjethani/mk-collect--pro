import api from './api';

export const getBanners = async () => {
  const res = await api.get('/banners');
  return res.data;
};

export const getFestivals = async () => {
  const res = await api.get('/festivals');
  return res.data;
};

export const getFestivalBySlug = async (slug) => {
  const res = await api.get(`/festivals/${slug}`);
  return res.data;
};

export const getOccasions = async () => {
  const res = await api.get('/occasions');
  return res.data;
};

export const getOccasionBySlug = async (slug) => {
  const res = await api.get(`/occasions/${slug}`);
  return res.data;
};

export const getVideos = async () => {
  const res = await api.get('/videos');
  return res.data;
};
