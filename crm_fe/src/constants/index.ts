export const APP_CONFIG = {
  APP_NAME: 'CRM Retail',
  API_URL: (import.meta.env.VITE_API_URL as string) || 'http://localhost:8080/api/v1',
};

export const ROUTES = {
  // Auth
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',

  // Main
  DASHBOARD: '/dashboard',
  CUSTOMERS: '/customers',
  PRODUCTS: '/products',
  ORDERS: '/orders',
  PROMOTIONS: '/promotions',
  STORES: '/stores',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
};

export const API_ENDPOINTS = {
  AUTH_LOGIN: '/auth/login',
  AUTH_SIGNUP: '/auth/signup',
  AUTH_REFRESH: '/auth/refresh',
  AUTH_LOGOUT: '/auth/logout',
  AUTH_ME: '/auth/me',
  AUTH_FORGOT_PASSWORD: '/auth/forgot-password',
  AUTH_VERIFY_OTP: '/auth/verify-otp',
  AUTH_RESET_PASSWORD: '/auth/reset-password',
};

export const PAGINATION_DEFAULTS = {
  LIMIT: 20,
  PAGE: 1,
};
