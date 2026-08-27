import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PinDots, NumericKeypad, Button } from '../../components';
import { useTheme } from '../../theme/ThemeProvider';
import { fontFamily, fontSize, spacing } from '../../theme/typography';
import { useSecurityStore } from '../../store/useSecurityStore';
import { useAuthStore } from '../../store/useAuthStore';

const PIN_LENGTH = 4;

export function UnlockScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const verifyPin = useSecurityStore((s) => s.verifyPin);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleDigit = async (digit: string) => {
    if (input.length >= PIN_LENGTH) return;
    const next = input + digit;
    setInput(next);
    setError('');

    if (next.length === PIN_LENGTH) {
      const ok = await verifyPin(next);
      if (!ok) {
        setError(t('security.incorrectPin'));
        setTimeout(() => setInput(''), 300);
      }
    }
  };

  const handleBackspace = () => setInput((prev) => prev.slice(0, -1));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.appName, { color: colors.primary }]}>{t('common.appName')}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('security.unlockSubtitle')}</Text>
        <PinDots length={PIN_LENGTH} filled={input.length} />
        {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
      </View>
      <NumericKeypad onPressDigit={handleDigit} onBackspace={handleBackspace} />
      <Button label={t('auth.logout')} variant="ghost" onPress={() => clearSession()} style={styles.logout} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  appName: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
  },
  subtitle: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
  },
  error: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
  },
  logout: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
});
