import api from './api';

export const setSessionFlagCookie = (active) => {
  if (typeof document === 'undefined') return;
  if (active) {
    document.cookie = `mc_customer_session=1; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
  } else {
    document.cookie = 'mc_customer_session=; path=/; max-age=0; SameSite=Lax';
  }
};

export const loginCustomer = async (credentials) => {
  const res = await api.post('/customer-auth/login', credentials);
  setSessionFlagCookie(true);
  return res.data;
};

export const registerCustomer = async (payload) => {
  const res = await api.post('/customer-auth/register', payload);
  setSessionFlagCookie(true);
  return res.data;
};

export const getCustomerMe = async () => {
  const res = await api.get('/customer-auth/me');
  if (res.data?.customer) {
    setSessionFlagCookie(true);
  }
  return res.data;
};

export const updateCustomerProfile = async (payload) => {
  const res = await api.patch('/customer-auth/profile', payload);
  return res.data;
};

export const changeCustomerPassword = async (payload) => {
  const res = await api.post('/customer-auth/change-password', payload);
  return res;
};

export const uploadCustomerPhoto = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/customer-auth/upload-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const logoutCustomer = async () => {
  const res = await api.post('/customer-auth/logout');
  setSessionFlagCookie(false);
  return res;
};
