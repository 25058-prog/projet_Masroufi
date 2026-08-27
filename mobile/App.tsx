import React, { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts, Cairo_400Regular, Cairo_500Medium, Cairo_600SemiBold, Cairo_700Bold } from '@expo-google-fonts/cairo';
import './src/i18n';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import { ToastProvider } from './src/components/Toast';
import { queryClient } from './src/services/queryClient';
import { useAuthStore } from './src/store/useAuthStore';
import { useSettingsStore } from './src/store/useSettingsStore';
import { useSecurityStore } from './src/store/useSecurityStore';
import { authApi } from './src/services/authApi';
import { RootNavigator } from './src/navigation/RootNavigator';
import { UnlockScreen } from './src/screens/security/UnlockScreen';
import { LanguageSwitchOverlay } from './src/components/LanguageSwitchOverlay';

function NavigationRoot() {
  const { colors, isDark } = useTheme();
  const user = useAuthStore((s) => s.user);
  const hasPin = useSecurityStore((s) => s.hasPin);
  const isLocked = useSecurityStore((s) => s.isLocked);
  const isSwitchingLanguage = useSettingsStore((s) => s.isSwitchingLanguage);

  if (isSwitchingLanguage) {
    return <LanguageSwitchOverlay />;
  }

  if (user && hasPin && isLocked) {
    return <UnlockScreen />;
  }

  return (
    <NavigationContainer
      theme={{
        dark: isDark,
        colors: {
          primary: colors.primary,
          background: colors.background,
          card: colors.surface,
          text: colors.textPrimary,
          border: colors.border,
          notification: colors.error,
        },
      }}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ Cairo_400Regular, Cairo_500Medium, Cairo_600SemiBold, Cairo_700Bold });
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const hydrateSecurity = useSecurityStore((s) => s.hydrate);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([hydrateAuth(), hydrateSettings(), hydrateSecurity()]).finally(() => setReady(true));
  }, [hydrateAuth, hydrateSettings, hydrateSecurity]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background') {
        const { refreshToken, clearSession } = useAuthStore.getState();
        if (refreshToken) {
          authApi.logout(refreshToken).catch(() => undefined);
        }
        clearSession();
      }
    });
    return () => subscription.remove();
  }, []);

  if (!fontsLoaded || !ready) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <ToastProvider>
              <NavigationRoot />
            </ToastProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
