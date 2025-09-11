// Application constants

export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
} as const;

export const ROUTES = {
  HOME: '/',
  BROWSE: '/audiobooks',
  CART: '/cart',
  LIBRARY: '/library',
  ADMIN_UPLOAD: '/admin/upload',
  ADMIN_DASHBOARD: '/admin/dashboard',
} as const;

export const API_ENDPOINTS = {
  HEALTH: '/api/health',
  AUDIOBOOKS: '/api/audiobooks',
  CART: '/api/cart',
  ORDERS: '/api/orders',
  UPLOADS: '/api/uploads',
} as const;
