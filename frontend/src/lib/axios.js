import axios from "axios";

// Standalone mode note:
// Frontend stores and hooks currently operate locally using localStorage / BroadcastChannel
// and do not invoke this axios instance. To reconnect to the Express backend in the future,
// restore axios imports in the stores.

const backendUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, "");

const axiosInstance = axios.create({
  baseURL: backendUrl
    ? `${backendUrl}/api`
    : import.meta.env.MODE === "development"
      ? "http://localhost:5000/api"
      : "/api",
  withCredentials: true,
});

export default axiosInstance;
