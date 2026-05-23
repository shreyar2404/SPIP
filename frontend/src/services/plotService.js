// src/services/plotService.js
// CHANGES: Added uploadPlotImages endpoint
import API from './api';

export const plotService = {
  getAll:       (params)    => API.get('/plots', { params }),
  getById:      (id)        => API.get(`/plots/${id}`),
  getByProject: (projectId) => API.get(`/plots/project/${projectId}`),
  compare:      (plotIds)   => API.post('/plots/compare', { plotIds }),
  updatePrice:  (id, pricePerSqft) => API.put(`/plots/${id}/price`, { pricePerSqft }),

  // Projects
  getAllProjects: (city) => API.get('/projects', { params: city ? { city } : {} }),
  getProjectById: (id)  => API.get(`/projects/${id}`),
  createProject:  (data) => API.post('/projects', data),
  getMyProjects:  ()    => API.get('/projects/my'),

  uploadLayout: (projectId, formData) =>
    API.post(`/projects/${projectId}/layout`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // NEW: Upload plot/project images
  uploadPlotImages: (projectId, formData) =>
    API.post(`/projects/${projectId}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};