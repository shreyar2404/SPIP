// src/services/bookingService.js
import API from './api';

export const bookingService = {
  // Customer / shared
  blockPlot: (data) => API.post('/bookings/block', data),
  cancelBooking: (id, reason) => API.put(`/bookings/${id}/cancel`, null, { params: { reason } }),
  getMyBookings: () => API.get('/bookings/my'),
  getByReference: (ref) => API.get(`/bookings/ref/${ref}`),
  initiatePayment: (data) => API.post('/payments/initiate', data),
  getPaymentByBooking: (bookingId) => API.get(`/payments/booking/${bookingId}`),

  // Builder-specific
  getBuilderBookings: () => API.get('/bookings/builder'),
  markAsSold: (id) => API.put(`/bookings/${id}/sold`),
};

// src/services/analyticsService.js - exported separately below