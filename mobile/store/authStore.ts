import { create } from 'zustand';
import { storage } from '../services/storage';
import api from '../services/api';
import { endpoints } from '../constants/api';
import { User } from '../types';
import * as authService from '../services/auth.service';

type AuthState = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: (token: string) => Promise<void>;
  loginWithApple: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  refreshProfile: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email: string, password: string) => {
    const data = await authService.login({ email, password });
    await storage.setItem('accessToken', data.accessToken);
    await storage.setItem('refreshToken', data.refreshToken);
    set({ user: data.user, token: data.accessToken, isAuthenticated: true });
  },

  register: async (name: string, email: string, password: string) => {
    const data = await authService.register({ name, email, password });
    await storage.setItem('accessToken', data.accessToken);
    await storage.setItem('refreshToken', data.refreshToken);
    set({ user: data.user, token: data.accessToken, isAuthenticated: true });
  },

  loginWithGoogle: async (token: string) => {
    const data = await authService.loginWithGoogle(token);
    await storage.setItem('accessToken', data.accessToken);
    await storage.setItem('refreshToken', data.refreshToken);
    set({ user: data.user, token: data.accessToken, isAuthenticated: true });
  },

  loginWithApple: async (token: string) => {
    const data = await authService.loginWithApple(token);
    await storage.setItem('accessToken', data.accessToken);
    await storage.setItem('refreshToken', data.refreshToken);
    set({ user: data.user, token: data.accessToken, isAuthenticated: true });
  },

  logout: async () => {
    await storage.deleteItem('accessToken');
    await storage.deleteItem('refreshToken');
    set({ user: null, token: null, isAuthenticated: false });
  },

  loadSession: async () => {
    try {
      const token = await storage.getItem('accessToken');
      if (token) {
        const { data } = await api.get(endpoints.auth.profile);
        set({ user: data, token, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      await storage.deleteItem('accessToken');
      await storage.deleteItem('refreshToken');
      set({ isLoading: false });
    }
  },

  updateUser: (data: Partial<User>) => {
    const currentUser = get().user;
    if (currentUser) {
      set({ user: { ...currentUser, ...data } });
    }
  },

  refreshProfile: async () => {
    try {
      const { data } = await api.get(endpoints.auth.profile);
      set({ user: data });
    } catch {
    }
  },
}));
