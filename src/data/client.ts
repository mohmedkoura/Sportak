/** Client configuration - single place to swap to Supabase / REST API later */

import { Platform } from 'react-native';
import {
  NetworkError,
  PaymentConfig,
  RepositoryError,
  UnauthorizedError,
  ValidationError,
} from './types';

/** Base URL from env; falls back to mock (no network) when empty */
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? '';

/** Optional API key / bearer token */
export const API_KEY = process.env.EXPO_PUBLIC_API_KEY ?? '';

/** Request timeout in ms */
export const REQUEST_TIMEOUT = 15000;

/** Whether to use mock repository (true when no API_BASE_URL) */
export const USE_MOCK = !API_BASE_URL;

/** Single source of truth for manual transfer numbers (Vodafone Cash / InstaPay) */
export const PAYMENT_CONFIG: PaymentConfig = {
  vodafoneCashNumber: process.env.EXPO_PUBLIC_VODAFONE_CASH_NUMBER ?? '01099887766',
  instapayAccount: process.env.EXPO_PUBLIC_INSTAPAY_ACCOUNT ?? 'sportak.captain@instapay',
};

let storedAuthToken: string | null = null;

export function setAuthToken(token: string | null): void {
  storedAuthToken = token;
}

export function getAuthToken(): string | null {
  return storedAuthToken;
}

/** Build full URL for an endpoint */
export function buildUrl(endpoint: string): string {
  if (!API_BASE_URL) return '';
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanEndpoint}`;
}

/** Default fetch options with auth header */
export function getDefaultHeaders(includeAuth = true): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (API_KEY) {
    headers['X-API-Key'] = API_KEY;
  }

  if (includeAuth && storedAuthToken) {
    headers.Authorization = `Bearer ${storedAuthToken}`;
  }

  return headers;
}

/** Generic fetch wrapper with timeout and typed error mapping */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  includeAuth = true
): Promise<T> {
  if (USE_MOCK) {
    throw new RepositoryError('API not configured - using mock repository', 'MOCK_ONLY');
  }

  const url = buildUrl(endpoint);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...getDefaultHeaders(includeAuth),
        ...options.headers,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({} as Record<string, unknown>));
      const message =
        typeof errorData.message === 'string' && errorData.message.length > 0
          ? errorData.message
          : `HTTP ${response.status}: ${response.statusText}`;

      if (response.status === 401) {
        throw new UnauthorizedError(message);
      }
      if (response.status === 400 || response.status === 422) {
        const fields =
          errorData.fields && typeof errorData.fields === 'object'
            ? (errorData.fields as Record<string, string>)
            : undefined;
        throw new ValidationError(message, fields);
      }
      throw new RepositoryError(message, `HTTP_${response.status}`, response.status);
    }

    if (response.status === 204) return {} as T;
    return (await response.json()) as T;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof RepositoryError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new NetworkError('Request timeout');
    }
    throw new NetworkError(error instanceof Error ? error.message : 'Network error');
  }
}

/** Platform-specific config */
export const PLATFORM_CONFIG = {
  isWeb: Platform.OS === 'web',
  isIOS: Platform.OS === 'ios',
  isAndroid: Platform.OS === 'android',
};
