import { AppLanguage } from '../i18n';

const LOCALE_MAP: Record<AppLanguage, string> = {
  ar: 'ar-u-nu-latn',
  fr: 'fr-FR',
  en: 'en-US',
};

export function formatNumber(value: number, language: AppLanguage): string {
  return new Intl.NumberFormat(LOCALE_MAP[language], { maximumFractionDigits: 2 }).format(value);
}

export function formatCurrency(value: number, currency: string, language: AppLanguage): string {
  return `${formatNumber(value, language)} ${currency}`;
}

export function formatDate(date: string | Date, language: AppLanguage): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(LOCALE_MAP[language], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function formatSignedAmount(value: number, currency: string, language: AppLanguage, positive: boolean): string {
  const sign = positive ? '+' : '-';
  return `${sign}${formatCurrency(Math.abs(value), currency, language)}`;
}
