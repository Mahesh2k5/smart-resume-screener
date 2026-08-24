import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

// Jobs
export const createJob = (data) => api.post('/api/jobs', data);
export const listJobs = () => api.get('/api/jobs');
export const getJob = (id) => api.get(`/api/jobs/${id}`);
export const deleteJob = (id) => api.delete(`/api/jobs/${id}`);

// Resumes
export const uploadResumes = (jobId, formData, onProgress) =>
  api.post(`/api/jobs/${jobId}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress,
  });

export const getCandidates = (jobId) => api.get(`/api/jobs/${jobId}/candidates`);

// Stats
export const getStats = () => api.get('/api/stats');

export default api;
