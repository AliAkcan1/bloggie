import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    const message = data?.message || 'Bir hata oluştu, lütfen tekrar deneyin';

    if (data?.code === 'USER_BANNED') {
      localStorage.removeItem('token');
      sessionStorage.setItem('banMessage', message);
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }

    const err = new Error(message);
    err.code = data?.code;
    err.mutedUntil = data?.mutedUntil;
    return Promise.reject(err);
  }
);

export default api;
