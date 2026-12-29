const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

export const API_BASE_URL = trimTrailingSlash(
  import.meta.env.VITE_API_URL || 'http://localhost:5047/api'
);

export const ASSISTANT_BASE_URL = trimTrailingSlash(
  import.meta.env.VITE_ASSISTANT_URL || 'http://localhost:8000'
);
