import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const PIN_KEY = 'masroufi_pin';

interface SecurityState {
  hasPin: boolean;
  isLocked: boolean;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setPin: (pin: string) => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  disablePin: () => Promise<void>;
  lock: () => void;
  unlock: () => void;
}

export const useSecurityStore = create<SecurityState>((set) => ({
  hasPin: false,
  isLocked: false,
  isHydrated: false,

  hydrate: async () => {
    const pin = await SecureStore.getItemAsync(PIN_KEY);
    set({ hasPin: !!pin, isLocked: !!pin, isHydrated: true });
  },

  setPin: async (pin: string) => {
    await SecureStore.setItemAsync(PIN_KEY, pin);
    set({ hasPin: true, isLocked: false });
  },

  verifyPin: async (pin: string) => {
    const stored = await SecureStore.getItemAsync(PIN_KEY);
    const ok = !!stored && stored === pin;
    if (ok) set({ isLocked: false });
    return ok;
  },

  disablePin: async () => {
    await SecureStore.deleteItemAsync(PIN_KEY);
    set({ hasPin: false, isLocked: false });
  },

  lock: () => set((state) => (state.hasPin ? { isLocked: true } : state)),
  unlock: () => set({ isLocked: false }),
}));
