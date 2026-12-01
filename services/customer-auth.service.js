import api from './api';

const setSameOriginSessionFlag = (active) => {
  if (typeof document === 'undefined') return;
  if (active) {
    document.cookie = `mc_customer_session=1; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
  } else {
    document.cookie = 'mc_customer_session=; path=/; max-age=0; SameSite=Lax';
  }
};

export const registerCustomer = async ({ name, phone, email, password }) => {
  const res = await api.post('/customer-auth/register', {
    name,
    phone,
    email: email || undefined,
    password,
  });
  setSameOriginSessionFlag(true);
  return res.data;
};

export const loginCustomer = async ({ identifier, password }) => {
  const res = await api.post('/customer-auth/login', {
    identifier,
    password,
  });
  setSameOriginSessionFlag(true);
  return res.data;
};

export const logoutCustomer = async () => {
  try {
    await api.post('/customer-auth/logout');
  } finally {
    setSameOriginSessionFlag(false);
  }
};

export const getCustomerMe = async () => {
  const res = await api.get('/customer-auth/me');
  setSameOriginSessionFlag(true);
  return res.data;
};

export const updateCustomerProfile = async (payload) => {
  const res = await api.patch('/customer-auth/profile', payload);
  return res.data;
};
