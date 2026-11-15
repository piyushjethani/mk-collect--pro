import api from './api';

export const validateCoupon = async (code, subtotal, customerPhone) => {
  const res = await api.post('/coupons/validate', {
    code,
    subtotal: Number(subtotal),
    customerPhone,
  });
  return res.data;
};

export const validateCart = async (items) => {
  const res = await api.post('/cart/validate', { items });
  return res.data;
};

export const createOrder = async (orderData) => {
  const res = await api.post('/orders', orderData);
  return res.data;
};

export const trackOrder = async (orderNumber, phone) => {
  const res = await api.get(
    `/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`
  );
  return res.data;
};
