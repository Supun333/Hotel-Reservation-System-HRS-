import axios from 'axios';
import { toast } from 'react-toastify';

// Create axios instance with base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Don't add token to login, signup, or public endpoints
    const publicEndpoints = ['/api/auth/login', '/api/auth/register', '/api/auth/signup'];
    const isPublicEndpoint = publicEndpoints.some(endpoint => config.url?.includes(endpoint));
    
    if (isPublicEndpoint) {
      console.log('API - Skipping token for public endpoint:', config.url);
      return config;
    }
    
    const user = localStorage.getItem('hotelUser');
    if (user) {
      try {
        const userData = JSON.parse(user);
        if (userData.token) {
          config.headers.Authorization = `Bearer ${userData.token}`;
          console.log('API - Adding token to request:', userData.token.substring(0, 20) + '...');
        } else {
          console.warn('API - No token found in user data');
        }
      } catch (error) {
        console.error('API - Error parsing user data:', error);
        localStorage.removeItem('hotelUser');
      }
    } else {
      console.log('API - No user in localStorage');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors and session management
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized - Session expired or invalid token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Clear user data
      localStorage.removeItem('hotelUser');
      localStorage.removeItem('hotelBookings');
      
      // Show session expired message
      toast.error('Your session has expired. Please login again.');
      
      // Redirect to login after a short delay
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    }

    // Handle 403 Forbidden - Insufficient permissions
    if (error.response?.status === 403) {
      toast.error('You do not have permission to perform this action.');
    }

    // Handle 404 Not Found
    if (error.response?.status === 404) {
      console.error('Resource not found:', error.config.url);
    }

    // Handle 500 Internal Server Error
    if (error.response?.status === 500) {
      toast.error('Server error. Please try again later.');
    }

    // Handle network errors
    if (error.code === 'ERR_NETWORK') {
      toast.error('Network error. Please check your connection.');
    }

    // Handle timeout errors
    if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Please try again.');
    }

    return Promise.reject(error);
  }
);

export default api;
