"use client";

import { create } from "zustand";
import api from "@/lib/api";
import type { Doctor, UserRole, LoginPayload, RegisterPayload, AuthResponse, AuthState } from "@/lib/types";

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (payload: LoginPayload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<{ data: AuthResponse }>("/auth/login", payload);
      const { accessToken, user } = res.data.data;
      localStorage.setItem("mediflow_token", accessToken);
      localStorage.setItem("mediflow_user", JSON.stringify(user));
      set({ user, token: accessToken, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (payload: RegisterPayload) => {
    set({ isLoading: true });
    try {
      await api.post("/auth/register", payload);
      set({ isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem("mediflow_token");
    localStorage.removeItem("mediflow_user");
    set({ user: null, token: null, isAuthenticated: false });
    window.location.href = "/login";
  },

  hydrate: () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("mediflow_token");
    const userStr = localStorage.getItem("mediflow_user");
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr) as Doctor;
        set({ user, token, isAuthenticated: true });
      } catch {
        set({ user: null, token: null, isAuthenticated: false });
      }
    }
  },

  getRole: () => {
    const { user } = get();
    return user?.role ?? null;
  },

  hasRole: (...roles: UserRole[]) => {
    const { user } = get();
    return user ? roles.includes(user.role) : false;
  },
}));
