import axios from 'axios';

const baseURL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.port === '5173'
    ? '/api'
    : 'http://localhost:5000/api');

const api = axios.create({
  baseURL,
  timeout: 30000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sovutishhub_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Let browser set multipart boundary for FormData
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  } else if (!config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sovutishhub_token');
    }
    if (!err.response && err.message) {
      err.userMessage =
        'Serverga ulanish mumkin emas (Fail to fetch). Backend: cd backend && npm run dev (port 5000)';
    }
    return Promise.reject(err);
  }
);

export default api;
