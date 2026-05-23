// src/services/adminService.js
import API from './api';

export const adminService = {
  getStats:      () => API.get('/admin/stats'),
  getAllUsers:    () => API.get('/admin/users'),
  getAllBookings: () => API.get('/admin/bookings'),
  getAllProjects: () => API.get('/admin/projects'),

  // ── New endpoints ──────────────────────────────────────────────
  deleteUser: (userId) => API.delete(`/admin/users/${userId}`),
  warnUser:   (userId, message) =>
    API.post(`/admin/users/${userId}/warn`, { message }),
};