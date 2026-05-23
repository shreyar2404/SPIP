// src/services/api.js
// Central Axios instance with JWT interceptor

import axios from 'axios';
import { toast } from 'react-toastify';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('spip_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally - redirect to login
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('spip_token');
      localStorage.removeItem('spip_user');
      window.location.href = '/login';
    }
    // Only show global toast for unexpected server errors (5xx)
    // 4xx errors are handled by individual components
    if (error.response?.status >= 500) {
      const message = error.response?.data?.error || 'Server error. Please try again later.';
      toast.error(message);
    }
    return Promise.reject(error);
  }
);

export default API;
