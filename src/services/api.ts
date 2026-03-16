import * as SecureStore from 'expo-secure-store';
import { API_URL, API_TIMEOUT, LOG_API_CALLS } from '../config';

/**
 * Custom API Error class with status, code, and validation errors
 */
export class ApiError extends Error {
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Request options extending standard RequestInit
 */
interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  timeout?: number;
  /** Number of retry attempts for failed requests (default: 0) */
  retries?: number;
  /** Skip auth token attachment (used internally for refresh) */
  skipAuth?: boolean;
}

/**
 * Retry configuration
 */
const RETRY_CONFIG = {
  /** Default number of retries for retryable errors */
  defaultRetries: 2,
  /** Base delay in ms for exponential backoff */
  baseDelay: 500,
  /** Maximum delay in ms */
  maxDelay: 10000,
  /** HTTP status codes that should be retried */
  retryableStatuses: new Set([408, 429, 500, 502, 503, 504]),
  /** Error codes that should be retried */
  retryableCodes: new Set(['TIMEOUT', 'NETWORK_ERROR']),
} as const;

/**
 * Calculate delay with exponential backoff and jitter
 */
function getRetryDelay(attempt: number): number {
  const delay = Math.min(RETRY_CONFIG.baseDelay * Math.pow(2, attempt), RETRY_CONFIG.maxDelay);
  // Add jitter (0-25% of delay)
  return delay + Math.random() * delay * 0.25;
}

/**
 * Check if an error is retryable
 */
function isRetryable(error: ApiError): boolean {
  if (error.code && RETRY_CONFIG.retryableCodes.has(error.code)) return true;
  if (RETRY_CONFIG.retryableStatuses.has(error.status)) return true;
  return false;
}

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

/**
 * Get the stored auth token
 */
async function getAuthToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync('auth_token');
  } catch (error) {
    console.error('❌ Error getting auth token:', error);
    return null;
  }
}

/**
 * Clear auth data on unrecoverable 401
 */
async function clearAuthData(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('refresh_token');
    await SecureStore.deleteItemAsync('user_data');
    console.log('🔓 Auth data cleared due to 401');
  } catch (e) {
    console.error('Error clearing auth data:', e);
  }
}

/**
 * Attempt to refresh the auth token (singleton to prevent concurrent refreshes)
 */
async function attemptTokenRefresh(): Promise<string | null> {
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const refreshToken = await SecureStore.getItemAsync('refresh_token');
      if (!refreshToken) return null;

      const response = await fetchWithAuth<{ token: string; refresh_token?: string }>(
        '/auth/refresh',
        { method: 'POST', body: { refresh_token: refreshToken }, skipAuth: true },
      );

      await SecureStore.setItemAsync('auth_token', response.token);
      if (response.refresh_token) {
        await SecureStore.setItemAsync('refresh_token', response.refresh_token);
      }

      console.log('✅ Token refreshed via API interceptor');
      return response.token;
    } catch {
      return null;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Wait for a specified duration
 */
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Core fetch wrapper with auth, timeout, retry, and error handling
 */
async function fetchWithAuth<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, timeout = API_TIMEOUT, retries = 0, skipAuth = false, ...restOptions } = options;
  const url = `${API_URL}${endpoint}`;

  // Get auth token
  const token = skipAuth ? null : await getAuthToken();

  // Setup headers
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
    if (LOG_API_CALLS) {
      console.log('🔐 Auth token attached to request');
    }
  }

  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  if (LOG_API_CALLS) {
    console.log('📤 API Request:', {
      method: options.method?.toUpperCase() || 'GET',
      url,
    });
  }

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (LOG_API_CALLS) {
      console.log('📥 API Response:', {
        status: response.status,
        url,
      });
    }

    // Handle 401 Unauthorized - attempt token refresh
    if (response.status === 401 && !skipAuth) {
      const newToken = await attemptTokenRefresh();
      if (newToken) {
        // Retry the original request with new token
        return fetchWithAuth<T>(endpoint, { ...options, skipAuth: true });
      }
      await clearAuthData();
      throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    // Handle 429 Rate Limit
    if (response.status === 429) {
      const error = new ApiError(
        'Too many requests. Please wait a moment and try again.',
        429,
        'RATE_LIMIT',
      );
      throw error;
    }

    // Handle non-OK responses
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      if (response.status === 422 && errorData.errors) {
        const error = new ApiError(
          errorData.message || 'Validation failed',
          422,
          'VALIDATION_ERROR',
        );
        error.errors = errorData.errors;
        throw error;
      }

      throw new ApiError(errorData.message || `HTTP ${response.status}`, response.status);
    }

    // Parse and return JSON response
    const data = await response.json();
    return data as T;
  } catch (error) {
    clearTimeout(timeoutId);

    // Wrap non-ApiError errors
    let apiError: ApiError;

    if (error instanceof ApiError) {
      apiError = error;
    } else if (error instanceof Error && error.name === 'AbortError') {
      apiError = new ApiError('Request timeout', 0, 'TIMEOUT');
    } else {
      apiError = new ApiError(
        error instanceof Error ? error.message : 'Network error',
        0,
        'NETWORK_ERROR',
      );
    }

    // Retry logic
    if (retries > 0 && isRetryable(apiError)) {
      const attempt = RETRY_CONFIG.defaultRetries - retries + 1;
      const delay = getRetryDelay(attempt);

      if (LOG_API_CALLS) {
        console.log(`🔄 Retrying request (attempt ${attempt}, delay ${Math.round(delay)}ms):`, url);
      }

      await wait(delay);
      return fetchWithAuth<T>(endpoint, { ...options, retries: retries - 1 });
    }

    if (LOG_API_CALLS && apiError instanceof ApiError) {
      console.error('❌ API Error:', {
        status: apiError.status,
        url,
        message: apiError.message,
      });
    }

    throw apiError;
  }
}

/**
 * API client with typed methods
 */
export const api = {
  get: <T>(endpoint: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    fetchWithAuth<T>(endpoint, {
      ...options,
      method: 'GET',
      retries: options?.retries ?? RETRY_CONFIG.defaultRetries,
    }),

  post: <T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) => fetchWithAuth<T>(endpoint, { ...options, method: 'POST', body }),

  put: <T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) => fetchWithAuth<T>(endpoint, { ...options, method: 'PUT', body }),

  patch: <T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) => fetchWithAuth<T>(endpoint, { ...options, method: 'PATCH', body }),

  delete: <T>(endpoint: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    fetchWithAuth<T>(endpoint, { ...options, method: 'DELETE' }),
};

export default api;
