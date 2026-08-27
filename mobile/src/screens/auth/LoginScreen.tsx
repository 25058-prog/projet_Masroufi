import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AxiosError } from 'axios';
import { Screen, Input, Button, AppLogo } from '../../components';
import { useTheme } from '../../theme/ThemeProvider';
import { fontFamily, fontSize, spacing } from '../../theme/typography';
import { authApi } from '../../services/authApi';
import { useAuthStore } from '../../store/useAuthStore';
import { AuthStackParamList } from '../../navigation/types';

export function LoginScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const setSession = useAuthStore((s) => s.setSession);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const { user, accessToken, refreshToken } = await authApi.login({
        identifier: identifier.trim(),
        password,
      });
      await setSession(user, accessToken, refreshToken);
    } catch (e) {
      const status = (e as AxiosError).response?.status;
      setError(status === 401 ? t('auth.invalidCredentials') : t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <AppLogo size={72} />
        <Text style={[styles.title, { color: colors.primary }]}>{t('common.appName')}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('auth.signIn')}</Text>
      </View>

      <Input
        label={t('auth.emailOrPhone')}
        value={identifier}
        onChangeText={(v) => {
          setIdentifier(v);
          setError('');
        }}
        autoCapitalize="none"
      />
      <Input
        label={t('auth.password')}
        value={password}
        onChangeText={(v) => {
          setPassword(v.replace(/\D/g, '').slice(0, 4));
          setError('');
        }}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={4}
      />

      {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

      <Button
        label={t('auth.login')}
        onPress={handleSubmit}
        loading={loading}
        disabled={!identifier.trim() || password.length !== 4}
      />

      <Text onPress={() => navigation.navigate('Register')} style={[styles.link, { color: colors.primary }]}>
        {t('auth.noAccount')} {t('auth.signUp')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
  },
  subtitle: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.base,
  },
  error: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  link: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
