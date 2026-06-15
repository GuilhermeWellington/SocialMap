import { storage } from './storage';
import api from './api';
import { endpoints } from '../constants/api';
import type { User } from '../types';

export type LoginDTO = {
  email: string;
  password: string;
};

export type RegisterDTO = {
  name: string;
  email: string;
  password: string;
};

export type AuthResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
};

export async function login(data: LoginDTO): Promise<AuthResponse> {
  const response = await api.post(endpoints.auth.login, data);
  return response.data;
}

export async function register(data: RegisterDTO): Promise<AuthResponse> {
  const response = await api.post(endpoints.auth.register, data);
  return response.data;
}

export async function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  const response = await api.post(endpoints.auth.google, { idToken });
  return response.data;
}

export async function loginWithApple(token: string): Promise<AuthResponse> {
  const response = await api.post(endpoints.auth.login + '/apple', { token });
  return response.data;
}

export async function refreshToken(): Promise<AuthResponse> {
  const refreshTokenValue = await storage.getItem('refreshToken');
  const response = await api.post(endpoints.auth.refreshToken, {
    refreshToken: refreshTokenValue,
  });
  return response.data;
}

export async function logout(): Promise<void> {
  await storage.deleteItem('accessToken');
  await storage.deleteItem('refreshToken');
}

export async function getStoredToken(): Promise<string | null> {
  return storage.getItem('accessToken');
}
