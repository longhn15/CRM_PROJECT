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

    const status = error.response?.status;
    const errorData = error.response?.data;
    const errorCode = errorData?.code;

    console.log('--- Auth Error Debug ---');
    console.log('Status:', status);
    console.log('Error Data:', errorData);
    console.log('Error Code:', errorCode);

    // Handle 401 Unauthorized
    if (status === 401 && !originalRequest._retry) {
      // If it's a terminal auth error (revoked or version mismatch), don't try to refresh
      if (errorCode === 'AUTH_011' || errorCode === 'AUTH_012') {
        state.logout();
        window.location.href = '/login';
        return Promise.reject(error);
      }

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
              { refreshToken, accessToken: state.accessToken },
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
        state.logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
