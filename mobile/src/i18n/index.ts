import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from './ar/translation.json';
import fr from './fr/translation.json';
import en from './en/translation.json';

export type AppLanguage = 'ar' | 'fr' | 'en';

export const SUPPORTED_LANGUAGES: { code: AppLanguage; label: string; nativeLabel: string; rtl: boolean }[] = [
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', rtl: true },
  { code: 'fr', label: 'French', nativeLabel: 'Français', rtl: false },
  { code: 'en', label: 'English', nativeLabel: 'English', rtl: false },
];

export const RTL_LANGUAGES: AppLanguage[] = ['ar'];

export function isRtlLanguage(language: AppLanguage): boolean {
  return RTL_LANGUAGES.includes(language);
}

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  resources: {
    ar: { translation: ar },
    fr: { translation: fr },
    en: { translation: en },
  },
  lng: 'ar',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
