import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : '/api';

const api = axios.create({
  baseURL: API_URL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me')
};

export const taskService = {
  createTask: (data) => api.post('/tasks', data),
  getTasks: (userId) => api.get('/tasks', { params: { userId } }),
  getTaskById: (id) => api.get(`/tasks/${id}`),
  updateProgress: (data) => api.post('/tasks/progress', data),
  getTaskLogs: (taskId) => api.get(`/tasks/${taskId}/logs`)
};

export const userService = {
  getStaffUsers: () => api.get('/users/staff'),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data)
};

export default api;
