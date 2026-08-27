import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export type Language = 'ar' | 'fr' | 'en';
export type Currency = 'MRU' | 'USD' | 'EUR' | 'GBP';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface CurrentUser {
  id: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string;
  language: Language;
  currency: Currency;
  theme: ThemeMode;
  isPrivateMode: boolean;
}

interface AuthState {
  user: CurrentUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrating: boolean;
  hydrate: () => Promise<void>;
  setSession: (user: CurrentUser, accessToken: string, refreshToken: string) => Promise<void>;
  updateUser: (user: CurrentUser) => void;
  setAccessToken: (accessToken: string) => void;
  clearSession: () => Promise<void>;
}

const ACCESS_TOKEN_KEY = 'masroufi_access_token';
const REFRESH_TOKEN_KEY = 'masroufi_refresh_token';
const USER_KEY = 'masroufi_user';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isHydrating: true,

  hydrate: async () => {
    const [accessToken, refreshToken, userJson] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.getItemAsync(USER_KEY),
    ]);
    set({
      accessToken,
      refreshToken,
      user: userJson ? (JSON.parse(userJson) as CurrentUser) : null,
      isHydrating: false,
    });
  },

  setSession: async (user, accessToken, refreshToken) => {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
      SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)),
    ]);
    set({ user, accessToken, refreshToken });
  },

  updateUser: (user) => {
    SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)).catch(() => undefined);
    set({ user });
  },

  setAccessToken: (accessToken) => {
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken).catch(() => undefined);
    set({ accessToken });
  },

  clearSession: async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
    ]);
    set({ user: null, accessToken: null, refreshToken: null });
  },
}));
