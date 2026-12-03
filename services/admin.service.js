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
  return res.data?.data || res.data;
};

export const uploadToCloudinary = async (file) => {
  // 1. Try Direct Signed Upload to Cloudinary
  try {
    const sigData = await getUploadSignature();
    const signature = sigData?.signature;
    const timestamp = sigData?.timestamp;
    const apiKey = sigData?.apiKey;
    const cloudName = sigData?.cloudName || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const folder = sigData?.folder || 'muskancollection';

    if (!signature || !apiKey || !cloudName) {
      throw new Error('Incomplete signature received from server.');
    }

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
      provider: 'cloudinary',
    };
  } catch (directErr) {
    console.warn('[Admin Media] Direct client upload failed, routing through backend upload:', directErr.message);

    // 2. Fallback to Backend Direct Upload (/api/admin/media/upload)
    const backendFormData = new FormData();
    backendFormData.append('file', file);

    const backendRes = await api.post('/admin/media/upload', backendFormData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    const resData = backendRes.data?.data || backendRes.data;
    return {
      url: resData.url,
      publicId: resData.publicId,
      width: resData.width,
      height: resData.height,
      provider: resData.provider || 'local',
      warning: resData.warning,
    };
  }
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

export const createAdminColor = async (payload) => {
  const res = await api.post('/admin/colors', payload);
  return res.data?.data || res.data;
};

export const getAdminSizes = async () => {
  const res = await api.get('/sizes');
  return res.data;
};

export const getAdminFestivals = async () => {
  const res = await api.get('/admin/festivals');
  return res.data;
};

export const createAdminFestival = async (payload) => {
  const res = await api.post('/admin/festivals', payload);
  return res.data;
};

export const updateAdminFestival = async (id, payload) => {
  const res = await api.put(`/admin/festivals/${id}`, payload);
  return res.data;
};

export const updateAdminFestivalProducts = async (id, productIds) => {
  const res = await api.put(`/admin/festivals/${id}/products`, { productIds });
  return res.data;
};

export const deleteAdminFestival = async (id) => {
  const res = await api.delete(`/admin/festivals/${id}`);
  return res.data;
};

export const getAdminOccasions = async () => {
  const res = await api.get('/admin/occasions');
  return res.data;
};

export const createAdminOccasion = async (payload) => {
  const res = await api.post('/admin/occasions', payload);
  return res.data;
};

export const updateAdminOccasion = async (id, payload) => {
  const res = await api.put(`/admin/occasions/${id}`, payload);
  return res.data;
};

export const deleteAdminOccasion = async (id) => {
  const res = await api.delete(`/admin/occasions/${id}`);
  return res.data;
};

// Orders
export const getAdminOrders = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const res = await api.get(`/admin/orders?${query.toString()}`);
  return res;
};

export const getAdminOrderById = async (id) => {
  const res = await api.get(`/admin/orders/${id}`);
  return res.data;
};

export const updateOrderStatus = async (id, status, notes) => {
  const res = await api.patch(`/admin/orders/${id}/status`, { status, notes });
  return res.data;
};

export const updateOrderTracking = async (id, trackingData) => {
  const res = await api.patch(`/admin/orders/${id}/tracking`, trackingData);
  return res.data;
};

export const updateOrderNotes = async (id, internalNotes) => {
  const res = await api.patch(`/admin/orders/${id}/notes`, { internalNotes });
  return res.data;
};

export const createAdminOrderShipment = async (id, force = false) => {
  const res = await api.post(`/admin/orders/${id}/shipment`, { force });
  return res.data;
};

export const simulateAdminCourierWebhook = async (id, payload) => {
  const res = await api.post(`/admin/orders/${id}/simulate-webhook`, payload);
  return res.data;
};

// Customers
export const getAdminCustomers = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const res = await api.get(`/admin/customers?${query.toString()}`);
  return res;
};

export const getAdminCustomerById = async (id) => {
  const res = await api.get(`/admin/customers/${id}`);
  return res.data;
};

// Enquiries
export const getAdminEnquiries = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const res = await api.get(`/admin/enquiries?${query.toString()}`);
  return res;
};

export const updateEnquiryStatus = async (id, status, internalNotes) => {
  const res = await api.patch(`/admin/enquiries/${id}`, { status, internalNotes });
  return res.data;
};

export const deleteEnquiry = async (id) => {
  const res = await api.delete(`/admin/enquiries/${id}`);
  return res.data;
};

// Coupons
export const getAdminCoupons = async () => {
  const res = await api.get('/admin/coupons');
  return res.data;
};

export const createAdminCoupon = async (payload) => {
  const res = await api.post('/admin/coupons', payload);
  return res.data;
};

export const updateAdminCoupon = async (id, payload) => {
  const res = await api.put(`/admin/coupons/${id}`, payload);
  return res.data;
};

export const deleteAdminCoupon = async (id) => {
  const res = await api.delete(`/admin/coupons/${id}`);
  return res.data;
};

// Banners
export const getAdminBanners = async () => {
  const res = await api.get('/admin/banners');
  return res.data;
};

export const createAdminBanner = async (payload) => {
  const res = await api.post('/admin/banners', payload);
  return res.data;
};

export const updateAdminBanner = async (id, payload) => {
  const res = await api.put(`/admin/banners/${id}`, payload);
  return res.data;
};

export const deleteAdminBanner = async (id) => {
  const res = await api.delete(`/admin/banners/${id}`);
  return res.data;
};

// Videos
export const getAdminVideos = async () => {
  const res = await api.get('/admin/videos');
  return res.data;
};

export const createAdminVideo = async (payload) => {
  const res = await api.post('/admin/videos', payload);
  return res.data;
};

export const updateAdminVideo = async (id, payload) => {
  const res = await api.put(`/admin/videos/${id}`, payload);
  return res.data;
};

export const deleteAdminVideo = async (id) => {
  const res = await api.delete(`/admin/videos/${id}`);
  return res.data;
};

// Reviews
export const getAdminReviews = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const res = await api.get(`/admin/reviews?${query.toString()}`);
  return res;
};

export const updateAdminReview = async (id, isApproved) => {
  const res = await api.patch(`/admin/reviews/${id}`, { isApproved });
  return res.data;
};

export const deleteAdminReview = async (id) => {
  const res = await api.delete(`/admin/reviews/${id}`);
  return res.data;
};

// Shop Settings
export const getShopSettings = async () => {
  const res = await api.get('/settings');
  return res.data;
};

export const updateShopSettings = async (payload) => {
  const res = await api.put('/admin/settings', payload);
  return res.data;
};

// In MC (Celebrity Looks & Seen on Icons)
export const getAdminCelebrityLooks = async () => {
  const res = await api.get('/admin/celebrity-looks');
  return res.data;
};

export const createAdminCelebrityLook = async (payload) => {
  const res = await api.post('/admin/celebrity-looks', payload);
  return res.data;
};

export const updateAdminCelebrityLook = async (id, payload) => {
  const res = await api.put(`/admin/celebrity-looks/${id}`, payload);
  return res.data;
};

export const deleteAdminCelebrityLook = async (id) => {
  const res = await api.delete(`/admin/celebrity-looks/${id}`);
  return res.data;
};

// Upcoming Collection Videos
export const getAdminUpcomingVideos = async () => {
  const res = await api.get('/admin/upcoming-videos');
  return res.data;
};

export const createAdminUpcomingVideo = async (payload) => {
  const res = await api.post('/admin/upcoming-videos', payload);
  return res.data;
};

export const updateAdminUpcomingVideo = async (id, payload) => {
  const res = await api.put(`/admin/upcoming-videos/${id}`, payload);
  return res.data;
};

export const deleteAdminUpcomingVideo = async (id) => {
  const res = await api.delete(`/admin/upcoming-videos/${id}`);
  return res.data;
};


