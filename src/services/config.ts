// src/services/config.ts
export const AppConfig = {
  useMock: (import.meta.env.VITE_USE_MOCK ?? 'false').toLowerCase() === 'true',
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/+$/, ''),
};
