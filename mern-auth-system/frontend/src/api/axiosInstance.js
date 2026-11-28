import axios from 'axios';

// Create configured Axios instance
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true // Crucial: Includes HTTP-Only cookies with requests
});

let inMemoryAccessToken = '';

// Update memory access token setter
export const setMemoryToken = (token) => {
  inMemoryAccessToken = token;
};

// Request Interceptor: Attach memory access token if present
api.interceptors.request.use((config) => {
  if (inMemoryAccessToken) {
    config.headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
  }
  return config;
});

// Response Interceptor: Catch 403 errors and auto-refresh expired access tokens
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Retry request once if access token expired
    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const res = await axios.post(
          'http://localhost:5000/api/auth/refresh',
          {},
          { withCredentials: true }
        );

        const newAccessToken = res.data.accessToken;
        setMemoryToken(newAccessToken);

        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        return api(originalRequest); // Retry original request
      } catch (refreshErr) {
        setMemoryToken('');
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default api;