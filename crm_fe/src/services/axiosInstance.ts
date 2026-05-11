import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const API_BASE_URL = (import.meta.env.VITE_API_URL as string) || 'http://localhost:8080/api/v1';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Track refresh token requests to prevent multiple calls
let refreshTokenPromise: Promise<string> | null = null;

// Request interceptor: Inject JWT token
axiosInstance.interceptors.request.use(
  (config) => {
    const state = useAuthStore.getState();
    const accessToken = state.accessToken;
    
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle 401 & auto refresh token
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const state = useAuthStore.getState();

    // If 401 and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // If refresh is already in progress, wait for it
      if (refreshTokenPromise) {
        try {
          const newAccessToken = await refreshTokenPromise;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosInstance(originalRequest);
        } catch {
          return Promise.reject(error);
        }
      }

      try {
        const refreshToken = state.refreshToken;
        
        if (!refreshToken) {
          state.logout();
          window.location.href = '/login';
          return Promise.reject(error);
        }

        // Start refresh token request
        refreshTokenPromise = (async () => {
          try {
            const response = await axios.post(
              `${API_BASE_URL}/auth/refresh`,
              { refreshToken },
              { withCredentials: true }
            );

            const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data.data;
            
            // Update store with new tokens
            const authState = useAuthStore.getState();
            authState.setAccessToken(newAccessToken);
            authState.setRefreshToken(newRefreshToken);

            return newAccessToken;
          } finally {
            refreshTokenPromise = null;
          }
        })();

        const newAccessToken = await refreshTokenPromise;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Refresh failed - logout
        state.logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
