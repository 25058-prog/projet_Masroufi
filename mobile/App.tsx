import React, { useEffect, useState } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider, focusManager } from '@tanstack/react-query';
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

const LOGOUT_AFTER_BACKGROUND_MS = 60_000;
const LAST_BACKGROUNDED_AT_KEY = 'masroufi_last_backgrounded_at';

// Persisted (not just in-memory) on purpose: a Force Stop or the OS killing
// the process outright skips any further JS on the way out, so an in-memory
// timestamp would be lost with it. Writing to AsyncStorage survives that —
// enforceSessionTimeout() below reads it back on the very next cold start.
async function markBackgrounded(): Promise<void> {
  try {
    await AsyncStorage.setItem(LAST_BACKGROUNDED_AT_KEY, String(Date.now()));
  } catch {
    // best-effort
  }
}

// Checked both on every cold start and on every return to the foreground —
// covers a normal resume AND a relaunch after Force Stop / the OS killing
// the app / a phone restart alike. A gap under a minute keeps the session
// (the auto-capture headless task needs it to still be valid while the app
// isn't in the foreground); a full minute or more away logs the user out.
async function enforceSessionTimeout(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(LAST_BACKGROUNDED_AT_KEY);
    if (!raw) return;
    await AsyncStorage.removeItem(LAST_BACKGROUNDED_AT_KEY);

    const elapsed = Date.now() - Number(raw);
    if (elapsed >= LOGOUT_AFTER_BACKGROUND_MS) {
      const { refreshToken, clearSession } = useAuthStore.getState();
      if (refreshToken) {
        authApi.logout(refreshToken).catch(() => undefined);
      }
      await clearSession();
    }
  } catch {
    // best-effort
  }
}

// Tells React Query the app regained/lost focus, so screens with stale data
// (e.g. a transaction the notification auto-capture task just created while
// the app was backgrounded) refetch the moment the user comes back — the
// same behavior Query gets for free from a browser's window-focus event.
function onAppStateChange(status: AppStateStatus) {
  if (Platform.OS !== 'web') {
    focusManager.setFocused(status === 'active');
  }

  if (status === 'background') {
    markBackgrounded();
  } else if (status === 'active') {
    enforceSessionTimeout();
  }
}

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
    // Enforce the timeout BEFORE hydrating the session, so a stale gap from
    // before this cold start (Force Stop, OS kill, phone restart) clears the
    // session first and hydrate() then correctly loads "logged out".
    enforceSessionTimeout().finally(() => {
      Promise.all([hydrateAuth(), hydrateSettings(), hydrateSecurity()]).finally(() => setReady(true));
    });
  }, [hydrateAuth, hydrateSettings, hydrateSecurity]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', onAppStateChange);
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
