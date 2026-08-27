import { create } from 'zustand';
import { I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';
import i18n, { AppLanguage, isRtlLanguage } from '../i18n';

export type Currency = 'MRU' | 'USD' | 'EUR' | 'GBP';

interface SettingsState {
  language: AppLanguage;
  currency: Currency;
  isHydrated: boolean;
  isSwitchingLanguage: boolean;
  hydrate: () => Promise<void>;
  setLanguage: (language: AppLanguage) => Promise<void>;
  setCurrency: (currency: Currency) => Promise<void>;
}

const LANGUAGE_KEY = 'masroufi_language';
const CURRENCY_KEY = 'masroufi_currency';

export const useSettingsStore = create<SettingsState>((set, get) => ({
  language: 'ar',
  currency: 'MRU',
  isHydrated: false,
  isSwitchingLanguage: false,

  hydrate: async () => {
    const [storedLanguage, storedCurrency] = await Promise.all([
      AsyncStorage.getItem(LANGUAGE_KEY),
      AsyncStorage.getItem(CURRENCY_KEY),
    ]);

    const language = (storedLanguage as AppLanguage) ?? 'ar';
    const currency = (storedCurrency as Currency) ?? 'MRU';

    await i18n.changeLanguage(language);
    applyRtlDirection(language);

    set({ language, currency, isHydrated: true });
  },

  setLanguage: async (language) => {
    if (language === get().language) return;

    // Only a real RTL/LTR flip needs the (slow, unavoidable) full app restart.
    const willRestart = isRtlLanguage(language) !== isRtlLanguage(get().language);
    if (willRestart) set({ isSwitchingLanguage: true });

    await AsyncStorage.setItem(LANGUAGE_KEY, language);
    await i18n.changeLanguage(language);
    applyRtlDirection(language);
    set({ language, isSwitchingLanguage: false });
  },

  setCurrency: async (currency) => {
    await AsyncStorage.setItem(CURRENCY_KEY, currency);
    set({ currency });
  },
}));

function applyRtlDirection(language: AppLanguage) {
  const shouldBeRtl = isRtlLanguage(language);
  if (I18nManager.isRTL !== shouldBeRtl) {
    I18nManager.allowRTL(shouldBeRtl);
    I18nManager.forceRTL(shouldBeRtl);
    // A full RTL/LTR layout flip requires a JS reload to take effect everywhere.
    Updates.reloadAsync().catch(() => undefined);
  }
}
