// Official Masroufi design-system tokens. Values are fixed by the design spec —
// do not invent new colors; extend this file instead.
export interface ThemeColors {
  // Brand
  primary: string;
  primaryDark: string;
  primaryLight: string;
  gold: string;
  goldLight: string;

  // Neutrals
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceSecondary: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  placeholder: string;
  white: string;

  // Semantic states (foreground + tinted background + on-tint text)
  success: string;
  successBackground: string;
  successText: string;
  warning: string;
  warningBackground: string;
  warningText: string;
  error: string;
  errorBackground: string;
  errorText: string;
  info: string;
  infoBackground: string;
  infoText: string;

  disabledBackground: string;
  disabledText: string;

  // Legacy aliases kept for backward compatibility
  primaryMuted: string;
  deepBlue: string;
}

export const lightColors: ThemeColors = {
  primary: '#16A34A',
  primaryDark: '#166534',
  primaryLight: '#22C55E',
  gold: '#F4C542',
  goldLight: '#FEF3C7',

  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  surfaceSecondary: '#F1F5F9',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  placeholder: '#94A3B8',
  white: '#FFFFFF',

  success: '#16A34A',
  successBackground: '#DCFCE7',
  successText: '#166534',
  warning: '#F59E0B',
  warningBackground: '#FEF3C7',
  warningText: '#92400E',
  error: '#EF4444',
  errorBackground: '#FEE2E2',
  errorText: '#991B1B',
  info: '#2563EB',
  infoBackground: '#DBEAFE',
  infoText: '#1D4ED8',

  disabledBackground: '#E2E8F0',
  disabledText: '#94A3B8',

  primaryMuted: '#DCFCE7',
  deepBlue: '#1E3A8A',
};

export const darkColors: ThemeColors = {
  primary: '#22C55E',
  primaryDark: '#16A34A',
  primaryLight: '#4ADE80',
  gold: '#F4C542',
  goldLight: '#78350F',

  background: '#0F172A',
  surface: '#1E293B',
  surfaceAlt: '#334155',
  surfaceSecondary: '#334155',
  border: '#475569',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  placeholder: '#64748B',
  white: '#FFFFFF',

  success: '#22C55E',
  successBackground: '#14532D',
  successText: '#86EFAC',
  warning: '#FBBF24',
  warningBackground: '#78350F',
  warningText: '#FCD34D',
  error: '#F87171',
  errorBackground: '#7F1D1D',
  errorText: '#FCA5A5',
  info: '#60A5FA',
  infoBackground: '#1E3A8A',
  infoText: '#93C5FD',

  disabledBackground: '#334155',
  disabledText: '#64748B',

  primaryMuted: '#14532D',
  deepBlue: '#60A5FA',
};
