// src/services/analyticsService.js
import API from './api';

export const analyticsService = {
  calculateRoi: (data) => API.post('/analytics/roi', data),
  getPriceAnalytics: (city, projectId) =>
    API.get('/analytics/price', { params: { city, projectId } }),
  getHeatmap: (city) => API.get('/analytics/heatmap', { params: { city } }),
  getRecommendation: (plotId) => API.get(`/analytics/recommend/${plotId}`),
};
