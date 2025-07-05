import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (credentials) => api.post('/users/login', credentials),
  register: (userData) => api.post('/users/register', userData),
  getProfile: () => api.get('/users/profile'),
  logout: () => api.post('/users/logout'),
};

// Dashboard API calls
export const dashboardAPI = {
  getDashboard: () => api.get('/dashboard'),
  getAccounts: () => api.get('/dashboard/accounts'),
  getTransactions: (limit = 10) => api.get(`/dashboard/transactions?limit=${limit}`),
};

// Account API calls
export const accountAPI = {
  getAccounts: () => api.get('/accounts'),
  deposit: (data) => api.post('/accounts/deposit', data),
  withdraw: (data) => api.post('/accounts/withdraw', data),
  transfer: (data) => api.post('/accounts/transfer', data),
};

// Transaction API calls
export const transactionAPI = {
  getTransactions: () => api.get('/transactions'),
  createTransaction: (data) => api.post('/transactions', data),
};

// AI API calls
export const aiAPI = {
  chat: (message) => api.post('/ai/chat', { message }),
  getRecommendations: () => api.get('/ai/recommendations'),
};

export default api; 