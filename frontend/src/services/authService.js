// src/services/authService.js
import API from './api';

export const authService = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  verifyEmail: (data) => API.post('/auth/verify-email', data),
  resendOtp: (email) => API.post('/auth/resend-otp', { email }),
  forgotPassword: (email) => API.post('/auth/forgot-password', { email }),
  resetPassword: (data) => API.post('/auth/reset-password', data),
  getProfile: () => API.get('/auth/me'),
};
