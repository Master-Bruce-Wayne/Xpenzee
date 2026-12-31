import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getApiErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  return err?.response?.data?.message || (err?.isAxiosError ? fallback : err?.message) || fallback;
}

export default api;
