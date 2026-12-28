// src/services/apiClient.ts
// Axios HTTP client terhubung ke Backend NestJS Panenara (app.setGlobalPrefix('api')).
// - Authorization: Bearer <access_token> otomatis
// - Menyimpan profil user lokal karena GET /api/auth/profile hanya mengembalikan payload JWT
// - Pemetaan error NestJS ({ statusCode, error, message: string | string[] }) ke ApiError

import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { CurrentUser } from '../types';
import { AppConfig } from './config';

const ACCESS_KEY = 'panenara_access_token';
const USER_KEY = 'panenara_user_profile';

export class ApiError extends Error {
  code: string;
  statusCode?: number;
  fields?: Record<string, string>;

  constructor(
    message: string,
    code = 'UNKNOWN_ERROR',
    statusCode?: number,
    fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.statusCode = statusCode;
    this.fields = fields;
  }
}

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getUser: (): CurrentUser | null => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CurrentUser;
    } catch {
      return null;
    }
  },
  save: (access: string, user?: CurrentUser) => {
    localStorage.setItem(ACCESS_KEY, access);
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

export const apiClient = axios.create({
  baseURL: AppConfig.apiBaseUrl,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccess();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url ?? '';

    // Backend Panenara memakai JWT 1 hari tanpa refresh endpoint.
    // Jika token expired / invalid (401) selain saat login, bersihkan sesi lokal.
    if (status === 401 && !url.includes('/auth/login')) {
      tokenStorage.clear();
    }

    return Promise.reject(toApiError(error));
  },
);

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    const raw = error.response?.data as unknown;
    const isEmptyBody =
      raw === undefined ||
      raw === null ||
      (typeof raw === 'string' && raw.trim() === '');
    const payload = (typeof raw === 'object' && raw !== null ? raw : undefined) as
      | {
          error?: string | { code?: string; message?: string; fields?: Record<string, string> };
          message?: string | string[];
          statusCode?: number;
        }
      | undefined;

    let msg: string | undefined;
    if (Array.isArray(payload?.message)) {
      msg = payload.message.join(', ');
    } else if (typeof payload?.message === 'string') {
      msg = payload.message;
    } else if (typeof payload?.error === 'object' && payload.error?.message) {
      msg = payload.error.message;
    }

    if (!msg) {
      if (
        error.code === 'ERR_NETWORK' ||
        error.response?.status === 502 ||
        error.response?.status === 504 ||
        (error.response?.status === 500 && isEmptyBody)
      ) {
        msg = 'Tidak dapat terhubung ke backend Panenara. Pastikan server backend NestJS sudah berjalan di http://localhost:3000.';
      } else {
        msg = error.message || 'Terjadi kesalahan pada server.';
      }
    }

    const code =
      typeof payload?.error === 'object' && payload.error?.code
        ? payload.error.code
        : typeof payload?.error === 'string'
        ? payload.error
        : error.code ?? 'HTTP_ERROR';

    const fields =
      typeof payload?.error === 'object' ? payload.error?.fields : undefined;

    return new ApiError(msg, code, error.response?.status ?? payload?.statusCode, fields);
  }
  if (error instanceof Error) {
    return new ApiError(error.message);
  }
  return new ApiError('Terjadi kesalahan yang tidak diketahui.');
}
