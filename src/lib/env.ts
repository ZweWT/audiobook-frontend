// Environment variables validation and type safety

interface EnvConfig {
  // Clerk configuration
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: string;
  CLERK_SECRET_KEY: string;
  NEXT_PUBLIC_CLERK_SIGN_IN_URL: string;
  NEXT_PUBLIC_CLERK_SIGN_UP_URL: string;
  NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL: string;
  NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL: string;

  // API configuration
  NEXT_PUBLIC_API_BASE_URL: string;

  // Application configuration
  NODE_ENV: 'development' | 'production' | 'test';
  NEXT_PUBLIC_APP_URL: string;

  // Feature flags (optional)
  NEXT_PUBLIC_ENABLE_ANALYTICS?: string;
  NEXT_PUBLIC_DEBUG_MODE?: string;
}

// Default values for environment variables
const defaultValues: Partial<EnvConfig> = {
  NEXT_PUBLIC_CLERK_SIGN_IN_URL: '/',
  NEXT_PUBLIC_CLERK_SIGN_UP_URL: '/',
  NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL: '/browse',
  NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL: '/browse',
  NEXT_PUBLIC_API_BASE_URL: 'http://localhost:8080',
  NODE_ENV: 'development',
  NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
};

// Required environment variables (only check in production)
const requiredEnvVars: Array<keyof EnvConfig> = [
  'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
  'NEXT_PUBLIC_API_BASE_URL',
];

// Validation function
function validateEnv(): EnvConfig {
  const env = process.env as Record<string, string | undefined>;

  // Only strictly validate in production, be lenient in development
  if (process.env.NODE_ENV === 'production') {
    const missing = requiredEnvVars.filter(key => !env[key]);
    if (missing.length > 0) {
      throw new Error(
        `Missing required environment variables: ${missing.join(', ')}\n` +
        'Please check your .env.local file or deployment configuration.'
      );
    }
  }

  // Build validated config with defaults
  const config: EnvConfig = {
    // Variables with defaults (fallback to demo values in development)
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || 'pk_test_demo_key',
    CLERK_SECRET_KEY: env.CLERK_SECRET_KEY || '',

    // Variables with defaults
    NEXT_PUBLIC_CLERK_SIGN_IN_URL: env.NEXT_PUBLIC_CLERK_SIGN_IN_URL || defaultValues.NEXT_PUBLIC_CLERK_SIGN_IN_URL!,
    NEXT_PUBLIC_CLERK_SIGN_UP_URL: env.NEXT_PUBLIC_CLERK_SIGN_UP_URL || defaultValues.NEXT_PUBLIC_CLERK_SIGN_UP_URL!,
    NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL: env.NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL || defaultValues.NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL!,
    NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL: env.NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL || defaultValues.NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL!,

    NEXT_PUBLIC_API_BASE_URL: env.NEXT_PUBLIC_API_BASE_URL || defaultValues.NEXT_PUBLIC_API_BASE_URL!,
    NODE_ENV: (env.NODE_ENV as EnvConfig['NODE_ENV']) || defaultValues.NODE_ENV!,
    NEXT_PUBLIC_APP_URL: env.NEXT_PUBLIC_APP_URL || defaultValues.NEXT_PUBLIC_APP_URL!,

    // Optional variables
    NEXT_PUBLIC_ENABLE_ANALYTICS: env.NEXT_PUBLIC_ENABLE_ANALYTICS,
    NEXT_PUBLIC_DEBUG_MODE: env.NEXT_PUBLIC_DEBUG_MODE,
  };

  // Additional validation (only in production with real keys)
  if (process.env.NODE_ENV === 'production' && config.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY !== 'pk_test_demo_key' && !config.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.startsWith('pk_')) {
    throw new Error('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY must start with "pk_"');
  }

  // Validate URLs
  try {
    new URL(config.NEXT_PUBLIC_API_BASE_URL);
    new URL(config.NEXT_PUBLIC_APP_URL);
  } catch (error) {
    throw new Error('Invalid URL in environment variables');
  }

  return config;
}

// Validate and export config
let envConfig: EnvConfig;

try {
  envConfig = validateEnv();
} catch (error) {
  if (process.env.NODE_ENV !== 'test') {
    console.error('Environment validation failed:', error);
    process.exit(1);
  }
  // Fallback for tests
  envConfig = defaultValues as EnvConfig;
}

export const env = envConfig;

// Helper functions for common environment checks
export const isDevelopment = env.NODE_ENV === 'development';
export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';

// Feature flags helpers
export const isAnalyticsEnabled = env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true';
export const isDebugMode = env.NEXT_PUBLIC_DEBUG_MODE === 'true' || isDevelopment;

// Clerk configuration object for easy import
export const clerkConfig = {
  publishableKey: env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  secretKey: env.CLERK_SECRET_KEY,
  signInUrl: env.NEXT_PUBLIC_CLERK_SIGN_IN_URL,
  signUpUrl: env.NEXT_PUBLIC_CLERK_SIGN_UP_URL,
  afterSignInUrl: env.NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL,
  afterSignUpUrl: env.NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL,
} as const;

// API configuration
export const apiConfig = {
  baseUrl: env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 30000, // 30 seconds
  retries: 3,
} as const;

// App configuration
export const appConfig = {
  url: env.NEXT_PUBLIC_APP_URL,
  name: 'AudioBook Platform',
  description: 'AI-powered audiobook platform with transcription and e-commerce',
} as const;

// Debug logging in development
if (isDevelopment && isDebugMode) {
  console.log('Environment configuration loaded:', {
    NODE_ENV: env.NODE_ENV,
    API_BASE_URL: env.NEXT_PUBLIC_API_BASE_URL,
    APP_URL: env.NEXT_PUBLIC_APP_URL,
    CLERK_CONFIGURED: !!env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    ANALYTICS_ENABLED: isAnalyticsEnabled,
  });
}
