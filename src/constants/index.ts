// Application constants to eliminate magic strings and centralize configuration

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

// Audiobook Status
export const AUDIOBOOK_STATUS = {
  PENDING: 'pending',
  READY: 'ready',
  PUBLISHED: 'published',
  FAILED: 'failed',
} as const;

export type AudiobookStatus = typeof AUDIOBOOK_STATUS[keyof typeof AUDIOBOOK_STATUS];

// Processing Event Stages
export const PROCESSING_STAGES = {
  UPLOAD: 'upload',
  UNPACK: 'unpack',
  TRANSCRIPTION_REQUEST: 'transcription_request',
  TRANSCRIPTION_WEBHOOK: 'transcription_webhook',
  AI_SUMMARY: 'ai_summary',
  PUBLISH: 'publish',
} as const;

export type ProcessingStage = typeof PROCESSING_STAGES[keyof typeof PROCESSING_STAGES];

// Processing Event Outcomes
export const PROCESSING_OUTCOMES = {
  STARTED: 'started',
  SUCCESS: 'success',
  FAILED: 'failed',
} as const;

export type ProcessingOutcome = typeof PROCESSING_OUTCOMES[keyof typeof PROCESSING_OUTCOMES];

// Order Status
export const ORDER_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export type OrderStatus = typeof ORDER_STATUS[keyof typeof ORDER_STATUS];

// Currency Options
export const CURRENCIES = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
} as const;

export type Currency = typeof CURRENCIES[keyof typeof CURRENCIES];

// Route Paths
export const ROUTES = {
  HOME: '/',
  BROWSE: '/browse',
  CART: '/cart',
  CHECKOUT: '/checkout',
  PROFILE: '/profile',
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    AUDIOBOOKS: '/admin/audiobooks',
  },
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  AUDIOBOOKS: '/api/audiobooks',
  USERS: '/api/users',
  CART: '/api/cart',
  ORDERS: '/api/orders',
  WEBHOOKS: '/api/webhooks',
} as const;

// File Upload Constraints
export const UPLOAD_CONSTRAINTS = {
  MAX_FILE_SIZE_MB: 100, // 100MB
  MAX_FILE_SIZE_BYTES: 100 * 1024 * 1024,
  ALLOWED_FILE_TYPES: ['.zip'],
  ALLOWED_MIME_TYPES: ['application/zip', 'application/x-zip-compressed'],
} as const;

// Pagination Defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;

// UI Constants
export const UI = {
  DEBOUNCE_DELAY: 300,
  TOAST_DURATION: 5000,
  LOADING_SPINNER_DELAY: 200,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error occurred. Please check your connection.',
  AUTH_REQUIRED: 'Authentication required to access this resource.',
  ACCESS_FORBIDDEN: 'You do not have permission to access this resource.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  UPLOAD_FAILED: 'File upload failed. Please try again.',
  INVALID_FILE_TYPE: 'Invalid file type. Only ZIP files are allowed.',
  FILE_TOO_LARGE: 'File is too large. Maximum size is 100MB.',
  GENERIC_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  UPLOAD_SUCCESS: 'Audiobook uploaded successfully!',
  PUBLISHED: 'Audiobook published successfully!',
  UNPUBLISHED: 'Audiobook unpublished successfully!',
  ADDED_TO_CART: 'Added to cart successfully!',
  REMOVED_FROM_CART: 'Removed from cart successfully!',
  ORDER_COMPLETED: 'Order completed successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
} as const;

// Processing Stage Display Names
export const STAGE_DISPLAY_NAMES: Record<ProcessingStage, string> = {
  [PROCESSING_STAGES.UPLOAD]: 'Uploading',
  [PROCESSING_STAGES.UNPACK]: 'Extracting Files',
  [PROCESSING_STAGES.TRANSCRIPTION_REQUEST]: 'Starting Transcription',
  [PROCESSING_STAGES.TRANSCRIPTION_WEBHOOK]: 'Processing Transcription',
  [PROCESSING_STAGES.AI_SUMMARY]: 'Generating Summary',
  [PROCESSING_STAGES.PUBLISH]: 'Publishing',
} as const;

// Status Display Names
export const STATUS_DISPLAY_NAMES: Record<AudiobookStatus, string> = {
  [AUDIOBOOK_STATUS.PENDING]: 'Processing',
  [AUDIOBOOK_STATUS.READY]: 'Ready for Review',
  [AUDIOBOOK_STATUS.PUBLISHED]: 'Published',
  [AUDIOBOOK_STATUS.FAILED]: 'Failed',
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  CART: 'audiobook_cart',
  USER_PREFERENCES: 'user_preferences',
  THEME: 'theme',
} as const;

// Environment Variables (with defaults)
export const ENV = {
  API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080',
  CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '',
  NODE_ENV: process.env.NODE_ENV || 'development',
} as const;

// Feature Flags (for future use)
export const FEATURES = {
  ENABLE_TRANSCRIPTION_PREVIEW: true,
  ENABLE_BULK_UPLOAD: false,
  ENABLE_ANALYTICS: false,
} as const;

// Regular Expressions
export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s\-\(\)]+$/,
  PRICE: /^\d+(\.\d{1,2})?$/,
} as const;

// Date/Time Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  DISPLAY_WITH_TIME: 'MMM dd, yyyy HH:mm',
  ISO: 'yyyy-MM-dd',
  TIME_ONLY: 'HH:mm',
} as const;

// Chart Colors (for admin dashboard)
export const CHART_COLORS = {
  PRIMARY: '#3b82f6',
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
  GRAY: '#6b7280',
} as const;
