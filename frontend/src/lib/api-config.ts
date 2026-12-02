// Centralized backend API URL configuration.
// Uses VITE_API_URL in production builds and falls back to local Django in development.

export const BACKEND_BASE = (
  import.meta.env?.["VITE_API_URL"] || "http://localhost:8000/api/v1"
).replace(/\/+$/, "");
