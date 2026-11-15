import api from './api';
import axios from 'axios';

// Dashboard
export const getDashboardStats = async () => {
  const res = await api.get('/admin/dashboard/stats');
  return res.data;
};

// Products
export const getAdminProducts = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const res = await api.get(`/admin/products?${query.toString()}`);
  return res;
};

export const getAdminProductById = async (id) => {
  const res = await api.get(`/admin/products/${id}`);
  return res.data;
};

export const createAdminProduct = async (payload) => {
  const res = await api.post('/admin/products', payload);
  return res.data;
};

export const updateAdminProduct = async (id, payload) => {
  const res = await api.put(`/admin/products/${id}`, payload);
  return res.data;
};

export const deleteAdminProduct = async (id) => {
  const res = await api.delete(`/admin/products/${id}`);
  return res.data;
};

// Inventory
export const updateInventory = async (variantId, stock) => {
  const res = await api.patch(`/admin/inventory/${variantId}`, { stock });
  return res.data;
};

// Cloudinary Direct Signed Uploads
export const getUploadSignature = async () => {
  const res = await api.post('/admin/media/signature');
  return res.data;
};

export const uploadToCloudinary = async (file) => {
  const sigData = await getUploadSignature();
  const { signature, timestamp, apiKey, cloudName, folder } = sigData;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);
  formData.append('folder', folder);

  const resourceType = file.type.startsWith('video/') ? 'video' : 'image';
  const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

  const uploadRes = await axios.post(uploadUrl, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  const cldData = uploadRes.data;

  // Record into database
  try {
    await saveMediaRecord({
      publicId: cldData.public_id,
      url: cldData.secure_url || cldData.url,
      type: resourceType === 'video' ? 'VIDEO' : 'IMAGE',
      format: cldData.format,
      size: cldData.bytes,
      width: cldData.width,
      height: cldData.height,
      folder: cldData.folder || folder,
    });
  } catch (err) {
    console.warn('[Admin Media] Could not record media to database:', err.message);
  }

  return {
    url: cldData.secure_url || cldData.url,
    publicId: cldData.public_id,
    width: cldData.width,
    height: cldData.height,
  };
};

// Media Library
export const getMediaList = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const res = await api.get(`/admin/media?${query.toString()}`);
  return res;
};

export const saveMediaRecord = async (record) => {
  const res = await api.post('/admin/media', record);
  return res.data;
};

export const deleteMediaRecord = async (id) => {
  const res = await api.delete(`/admin/media/${id}`);
  return res.data;
};

// Categories & Subcategories
export const getAdminCategories = async () => {
  const res = await api.get('/categories?all=true');
  return res.data;
};

export const createAdminCategory = async (payload) => {
  const res = await api.post('/admin/categories', payload);
  return res.data;
};

export const updateAdminCategory = async (id, payload) => {
  const res = await api.put(`/admin/categories/${id}`, payload);
  return res.data;
};

export const deleteAdminCategory = async (id) => {
  const res = await api.delete(`/admin/categories/${id}`);
  return res.data;
};

export const createAdminSubcategory = async (payload) => {
  const res = await api.post('/admin/subcategories', payload);
  return res.data;
};

export const updateAdminSubcategory = async (id, payload) => {
  const res = await api.put(`/admin/subcategories/${id}`, payload);
  return res.data;
};

export const deleteAdminSubcategory = async (id) => {
  const res = await api.delete(`/admin/subcategories/${id}`);
  return res.data;
};

// Colors, Sizes, Festivals, Occasions metadata
export const getAdminColors = async () => {
  const res = await api.get('/colors');
  return res.data;
};

export const getAdminSizes = async () => {
  const res = await api.get('/sizes');
  return res.data;
};

export const getAdminFestivals = async () => {
  const res = await api.get('/festivals');
  return res.data;
};

export const getAdminOccasions = async () => {
  const res = await api.get('/occasions');
  return res.data;
};
