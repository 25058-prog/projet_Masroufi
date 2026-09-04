import React, { useCallback, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Switch, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen, Card, Button } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { useAuthStore, Currency, ThemeMode } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useSecurityStore } from '../store/useSecurityStore';
import { usersApi } from '../services/usersApi';
import { authApi } from '../services/authApi';
import { SUPPORTED_LANGUAGES, AppLanguage } from '../i18n';
import { useToast } from '../components/Toast';
import { readDebugLog, clearDebugLog } from '../services/notificationCapture';
import { RootStackParamList } from '../navigation/types';

const CURRENCIES: Currency[] = ['MRU', 'USD', 'EUR', 'GBP'];
const THEME_MODES: ThemeMode[] = ['light', 'dark', 'system'];

export function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const clearSession = useAuthStore((s) => s.clearSession);

  const { language, currency, setLanguage, setCurrency } = useSettingsStore();
  const [isPrivateMode, setIsPrivateMode] = useState(!!user?.isPrivateMode);

  const hasPin = useSecurityStore((s) => s.hasPin);
  const disablePin = useSecurityStore((s) => s.disablePin);

  const [notificationCaptureEnabled, setNotificationCaptureEnabled] = useState(false);
  const [notificationCaptureAvailable, setNotificationCaptureAvailable] = useState(false);

  // The native notification-listener module only exists in a custom dev/production
  // build, not in Expo Go — there NativeModules.RNAndroidNotificationListener is
  // undefined, so this must be checked (not just requiring the JS wrapper, which
  // always succeeds either way).
  const getNotificationListenerModule = (): { getPermissionStatus: () => Promise<string>; requestPermission: () => void } | null => {
    if (Platform.OS !== 'android') return null;
    try {
      const mod = require('react-native-android-notification-listener');
      const native = mod?.default ?? mod;
      if (!native || typeof native.getPermissionStatus !== 'function') return null;
      return native;
    } catch {
      return null;
    }
  };

  useFocusEffect(
    useCallback(() => {
      const notificationListener = getNotificationListenerModule();
      if (!notificationListener) {
        setNotificationCaptureAvailable(false);
        return;
      }
      setNotificationCaptureAvailable(true);
      notificationListener.getPermissionStatus().then((status: string) => {
        setNotificationCaptureEnabled(status === 'authorized');
      });
    }, []),
  );

  const handleNotificationCaptureToggle = () => {
    const notificationListener = getNotificationListenerModule();
    notificationListener?.requestPermission();
  };

  const handleShowDebugLog = async () => {
    const log = await readDebugLog();
    Alert.alert(
      'Debug log',
      log.length > 0 ? log.join('\n\n') : 'Empty — the headless task was never invoked since this log was last cleared.',
      [
        { text: 'Clear', style: 'destructive', onPress: () => clearDebugLog() },
        { text: 'OK', style: 'cancel' },
      ],
    );
  };

  const handlePinToggle = (value: boolean) => {
    if (value) {
      navigation.navigate('SetPin');
      return;
    }
    Alert.alert(t('security.disablePin'), t('security.disablePinConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('security.disablePin'), style: 'destructive', onPress: () => disablePin() },
    ]);
  };

  const persistUser = async (patch: Parameters<typeof usersApi.update>[0]) => {
    try {
      const updated = await usersApi.update(patch);
      updateUser(updated);
    } catch {
      toast.show(t('common.error'), 'error');
    }
  };

  const handleLanguageChange = async (code: AppLanguage) => {
    await setLanguage(code);
    await persistUser({ language: code });
  };

  const handleCurrencyChange = async (code: Currency) => {
    await setCurrency(code);
    await persistUser({ currency: code });
  };

  const handleThemeChange = async (nextMode: ThemeMode) => {
    setMode(nextMode);
    await persistUser({ theme: nextMode });
  };

  const handlePrivateModeToggle = async (value: boolean) => {
    setIsPrivateMode(value);
    await persistUser({ isPrivateMode: value });
  };

  const handleLogout = async () => {
    if (refreshToken) {
      authApi.logout(refreshToken).catch(() => undefined);
    }
    await clearSession();
  };

  const handleDeleteAccount = () => {
    Alert.alert(t('profile.deleteAccount'), t('profile.deleteAccountConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await usersApi.remove();
          await clearSession();
        },
      },
    ]);
  };

  return (
    <Screen>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{t('profile.settings')}</Text>

      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{t('profile.language')}</Text>
      <Card style={styles.optionRow}>
        {SUPPORTED_LANGUAGES.map((item) => {
          const selected = item.code === language;
          return (
            <Pressable
              key={item.code}
              onPress={() => handleLanguageChange(item.code)}
              style={[styles.optionChip, { backgroundColor: selected ? colors.primary : colors.surfaceAlt }]}
            >
              <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium }}>
                {item.nativeLabel}
              </Text>
            </Pressable>
          );
        })}
      </Card>

      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{t('profile.currency')}</Text>
      <Card style={styles.optionRow}>
        {CURRENCIES.map((item) => {
          const selected = item === currency;
          return (
            <Pressable
              key={item}
              onPress={() => handleCurrencyChange(item)}
              style={[styles.optionChip, { backgroundColor: selected ? colors.primary : colors.surfaceAlt }]}
            >
              <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium }}>{item}</Text>
            </Pressable>
          );
        })}
      </Card>

      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{t('profile.theme')}</Text>
      <Card style={styles.optionRow}>
        {THEME_MODES.map((item) => {
          const selected = item === mode;
          return (
            <Pressable
              key={item}
              onPress={() => handleThemeChange(item)}
              style={[styles.optionChip, { backgroundColor: selected ? colors.primary : colors.surfaceAlt }]}
            >
              <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium }}>
                {t(`profile.theme${item.charAt(0).toUpperCase()}${item.slice(1)}`)}
              </Text>
            </Pressable>
          );
        })}
      </Card>

      <Card style={styles.switchRow}>
        <Text style={[styles.switchLabel, { color: colors.textPrimary }]}>{t('profile.privateMode')}</Text>
        <Switch value={isPrivateMode} onValueChange={handlePrivateModeToggle} trackColor={{ true: colors.primary }} />
      </Card>

      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{t('profile.security')}</Text>
      <Card style={styles.switchRow}>
        <Text style={[styles.switchLabel, { color: colors.textPrimary }]}>{t('security.pinLock')}</Text>
        <Switch value={hasPin} onValueChange={handlePinToggle} trackColor={{ true: colors.primary }} />
      </Card>
      {hasPin ? (
        <Button
          label={t('security.changePin')}
          variant="secondary"
          onPress={() => navigation.navigate('SetPin')}
          style={styles.logoutButton}
        />
      ) : null}

      {Platform.OS === 'android' ? (
        <>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{t('transactions.autoCapture')}</Text>
          {notificationCaptureAvailable ? (
            <>
              <Card style={styles.switchRow}>
                <Text style={[styles.switchLabel, { color: colors.textPrimary }]}>
                  {notificationCaptureEnabled ? t('transactions.autoCaptureOn') : t('transactions.autoCaptureOff')}
                </Text>
                <Switch
                  value={notificationCaptureEnabled}
                  onValueChange={handleNotificationCaptureToggle}
                  trackColor={{ true: colors.primary }}
                />
              </Card>
              <Button label="Debug log" variant="secondary" onPress={handleShowDebugLog} style={styles.logoutButton} />
              <Text style={[styles.hint, { color: colors.textSecondary }]}>{t('transactions.autoCaptureHint')}</Text>
            </>
          ) : (
            <Text style={[styles.hint, { color: colors.textSecondary }]}>{t('transactions.autoCaptureNeedsBuild')}</Text>
          )}
        </>
      ) : null}

      <Button label={t('auth.logout')} variant="secondary" onPress={handleLogout} style={styles.logoutButton} />
      <Button label={t('profile.deleteAccount')} variant="danger" onPress={handleDeleteAccount} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    marginBottom: spacing.xs,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  optionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  switchLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.base,
  },
  logoutButton: {
    marginBottom: spacing.sm,
  },
  hint: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
  },
});
