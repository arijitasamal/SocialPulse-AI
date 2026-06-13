import axios from 'axios';
import { useStore } from '../store/store';

// Set default API host based on environment variable
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30s
});

// Interceptor to inject JWT token in Request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sp_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to catch 401 Unauthorized in Response
api.interceptors.response.use(
  (response) => {
    // Return the response data directly if it uses envelope format
    if (response.data && response.data.hasOwnProperty('success')) {
      return response.data;
    }
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear store session
      const store = useStore.getState();
      if (store.isAuthenticated) {
        store.logout();
        window.location.href = '/login';
      }
    }
    
    // Extract details message if present in standard FastAPI format
    const errorMessage = error.response?.data?.message || error.response?.data?.detail || 'An error occurred during request execution.';
    return Promise.reject(new Error(errorMessage));
  }
);

export default api;
