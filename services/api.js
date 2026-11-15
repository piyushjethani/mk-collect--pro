import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor to unwrap data and normalize errors
api.interceptors.response.use(
  (response) => {
    // If backend returns standard envelope { success, data, message, meta }
    if (response.data && response.data.success !== undefined) {
      return response.data;
    }
    return response.data;
  },
  (error) => {
    const errorMsg =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';

    return Promise.reject({
      message: errorMsg,
      errors: error.response?.data?.errors,
      status: error.response?.status,
    });
  }
);

export default api;
