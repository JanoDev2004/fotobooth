import { create } from "zustand";
import { toast } from "react-hot-toast";
import axiosInstance from "../lib/axios";

function formatUser(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

export const useAuthStore = create((set, get) => ({
  user: null,
  isAdmin: false,
  loading: false,
  checkingAuth: true,

  setUser: (user) => {
    const safeUser = formatUser(user);
    set({ user: safeUser, isAdmin: safeUser?.role === "admin" });
  },

  signup: async ({ fullName, email, password, confirmPassword, gender = "Male" }) => {
    set({ loading: true });

    if (confirmPassword && password !== confirmPassword) {
      set({ loading: false });
      toast.error("Passwords do not match");
      return null;
    }

    if (!fullName?.trim() || !email?.trim() || !password) {
      set({ loading: false });
      const message = "Full name, email, and password are required";
      toast.error(message);
      throw new Error(message);
    }

    if (password.length < 6) {
      set({ loading: false });
      const message = "Password must be at least 6 characters long";
      toast.error(message);
      throw new Error(message);
    }

    try {
      const res = await axiosInstance.post("/auth/signup", {
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        password,
        gender,
      });
      const safeUser = formatUser(res.data?.user || res.data);
      set({ user: safeUser, isAdmin: safeUser?.role === "admin", loading: false });
      toast.success("Admin account created successfully!");
      return safeUser;
    } catch (error) {
      set({ loading: false });
      const message =
        error.response?.data?.message || "Unable to connect to server. Please check backend.";
      toast.error(message);
      throw new Error(message);
    }
  },

  login: async (email, password, turnstileToken = "") => {
    set({ loading: true });
    try {
      const res = await axiosInstance.post("/auth/login", {
        email: String(email || "").toLowerCase().trim(),
        password,
        turnstileToken,
      });
      const safeUser = formatUser(res.data?.user || res.data);
      if (!safeUser || safeUser.role !== "admin") {
        set({ loading: false });
        toast.error("Access denied: Admin accounts only.");
        return null;
      }
      set({ user: safeUser, isAdmin: true, loading: false });
      toast.success("Welcome back, Admin!");
      return safeUser;
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || "Unable to log in. Please check credentials and backend.");
      return null;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await axiosInstance.post("/auth/logout");
    } catch {}
    set({ user: null, isAdmin: false, loading: false });
    toast.success("Logged out successfully");
  },

  checkAuth: async ({ silent = false } = {}) => {
    if (!silent && !get().user) {
      set({ checkingAuth: true });
    }
    try {
      const res = await axiosInstance.get("/auth/profile");
      const safeUser = formatUser(res.data?.user || res.data);
      set({ user: safeUser, isAdmin: safeUser?.role === "admin", checkingAuth: false });
    } catch (error) {
      if (error.response?.status === 401) {
        try {
          const refreshRes = await axiosInstance.post("/auth/refresh-token");
          const safeUser = formatUser(refreshRes.data?.user);
          if (safeUser) {
            set({ user: safeUser, isAdmin: safeUser.role === "admin", checkingAuth: false });
            return;
          }
        } catch {}
      }
      set({ user: null, isAdmin: false, checkingAuth: false });
    }
  },

  refreshToken: async () => {
    const res = await axiosInstance.post("/auth/refresh-token");
    const safeUser = formatUser(res.data?.user);
    if (safeUser) {
      set({ user: safeUser, isAdmin: safeUser.role === "admin" });
    }
    return res.data;
  },
}));
