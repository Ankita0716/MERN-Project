import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tm_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthRequest = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem('tm_token');
      localStorage.removeItem('tm_user');
      window.dispatchEvent(new Event('tm:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  getProfile: () => api.get('/auth/profile'),
  deleteProfile: () => api.delete('/auth/profile'),
};

export const taskAPI = {
  getAll: (params = {}) => {
    const cleanParams = {};
    if (params.status && params.status !== 'All') cleanParams.status = params.status;
    if (params.priority && params.priority !== 'All') cleanParams.priority = params.priority;
    if (params.search && params.search.trim()) cleanParams.search = params.search.trim();
    if (params.dueDate) cleanParams.dueDate = params.dueDate;
    return api.get('/tasks', { params: cleanParams });
  },
  getById: (id) => api.get(`/tasks/${id}`),
  create: (payload) => api.post('/tasks', payload),
  update: (id, payload) => api.put(`/tasks/${id}`, payload),
  updateStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
  remove: (id) => api.delete(`/tasks/${id}`),
};

export const getApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message === 'Network Error') {
    return 'Unable to reach the backend server. Please verify it is running.';
  }
  return fallback;
};

export default api;
