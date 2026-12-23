import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api",
  headers: { "Content-Type": "application/json" },
});

// ─── Request Interceptor: Attach JWT ──────────────────────────────────
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("mediflow_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ─── Response Interceptor: Unwrap + handle 401 ───────────────────────
api.interceptors.response.use(
  (response) => {
    // The backend wraps responses in { success, data, timestamp }
    // Return the full response — callers can unwrap .data as needed
    return response;
  },
  (error) => {
    // A 401 from login means wrong credentials: let the form show it
    if (error.response?.status === 401 && error.config?.url !== "/auth/login") {
      if (typeof window !== "undefined") {
        localStorage.removeItem("mediflow_token");
        localStorage.removeItem("mediflow_user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
