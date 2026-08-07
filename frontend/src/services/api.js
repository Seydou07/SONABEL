// services/api.js
import axios from 'axios';

const isLocalhost = Boolean(
  window.location.hostname === 'localhost' ||
  window.location.hostname === '[::1]' ||
  window.location.hostname === '127.0.0.1' ||
  window.location.hostname.match(/^192\.168\./) ||
  window.location.hostname.match(/^172\.16\./) ||
  window.location.hostname.match(/^10\./)
);

const API_URL = (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim() !== '') 
  ? `${process.env.REACT_APP_API_URL.replace(/\/$/, '')}/api` 
  : (isLocalhost ? `http://${window.location.hostname}:3000/api` : '/api');

console.log('Backend API Base URL:', API_URL);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Si on reçoit un 401, on nettoie le localStorage et on redirige vers login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('isAuthenticated');

      // Éviter la redirection infinie si on est déjà sur la page login
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    console.error('API Error:', error);
    if (error.response && error.response.data) {
      console.error('Error Details:', error.response.data);
    }
    return Promise.reject(error);
  }
);

export default api;
