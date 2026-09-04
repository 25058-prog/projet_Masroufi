import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

// expo-secure-store reliably answers only inside a normal Activity-backed JS
// context. A Headless JS task (e.g. the Android notification listener, which
// can run while the app has no foreground Activity) got `null` back from it
// in practice, silently locking auto-capture out of a signed-in session. As
// a fallback specifically for that context, mirror the tokens into
// AsyncStorage on every write — plain SharedPreferences storage, which does
// not depend on an Activity. Tradeoff: unlike SecureStore, AsyncStorage is
// not encrypted at rest, so this mirror holds ONLY the access + refresh
// tokens (already opaque, short/rotatable-lived JWTs), never the full user
// profile or anything more sensitive.
const HEADLESS_AUTH_MIRROR_KEY = 'masroufi_headless_auth_mirror';

interface HeadlessAuthMirror {
  accessToken: string;
  refreshToken: string;
}

async function writeHeadlessAuthMirror(accessToken: string, refreshToken: string): Promise<void> {
  try {
    await AsyncStorage.setItem(HEADLESS_AUTH_MIRROR_KEY, JSON.stringify({ accessToken, refreshToken }));
  } catch {
    // best-effort mirror only
  }
}

async function clearHeadlessAuthMirror(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HEADLESS_AUTH_MIRROR_KEY);
  } catch {
    // best-effort mirror only
  }
}

export async function readHeadlessAuthMirror(): Promise<HeadlessAuthMirror | null> {
  try {
    const raw = await AsyncStorage.getItem(HEADLESS_AUTH_MIRROR_KEY);
    return raw ? (JSON.parse(raw) as HeadlessAuthMirror) : null;
  } catch {
    return null;
  }
}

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
      writeHeadlessAuthMirror(accessToken, refreshToken),
    ]);
    set({ user, accessToken, refreshToken });
  },

  updateUser: (user) => {
    SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)).catch(() => undefined);
    set({ user });
  },

  setAccessToken: (accessToken) => {
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken).catch(() => undefined);
    set((state) => {
      if (state.refreshToken) writeHeadlessAuthMirror(accessToken, state.refreshToken);
      return { accessToken };
    });
  },

  clearSession: async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
      clearHeadlessAuthMirror(),
    ]);
    set({ user: null, accessToken: null, refreshToken: null });
  },
}));
