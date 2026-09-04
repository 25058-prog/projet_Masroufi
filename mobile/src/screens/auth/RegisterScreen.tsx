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
import { useSettingsStore } from '../../store/useSettingsStore';
import { AuthStackParamList } from '../../navigation/types';

function hasRepeatedDigit(pin: string): boolean {
  return new Set(pin).size !== pin.length;
}

export function RegisterScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const setSession = useAuthStore((s) => s.setSession);
  const { language, currency } = useSettingsStore();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const clearError = () => setError('');

  const canSubmit =
    !!firstName.trim() && !!lastName.trim() && !!email.trim() && password.length === 4 && confirmPassword.length === 4;

  const handleSubmit = async () => {
    setError('');
    if (!/^\d{4}$/.test(password)) {
      setError(t('auth.passwordTooShort'));
      return;
    }
    if (hasRepeatedDigit(password)) {
      setError(t('auth.noRepeatDigits'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      const { user, accessToken, refreshToken } = await authApi.register({
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        language,
        currency,
      });
      await setSession(user, accessToken, refreshToken);
    } catch (e) {
      const response = (e as AxiosError<{ message?: string }>).response;
      if (response?.status === 409) {
        const backendMessage = response.data?.message ?? '';
        setError(backendMessage.includes('phone') ? t('auth.phoneInUse') : t('auth.emailInUse'));
      } else {
        setError(t('common.error'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <AppLogo size={72} />
        <Text style={[styles.title, { color: colors.primary }]}>{t('auth.register')}</Text>
      </View>

      <Input label={t('auth.firstName')} value={firstName} onChangeText={(v) => { setFirstName(v); clearError(); }} />
      <Input label={t('auth.lastName')} value={lastName} onChangeText={(v) => { setLastName(v); clearError(); }} />
      <Input
        label={t('auth.email')}
        value={email}
        onChangeText={(v) => { setEmail(v); clearError(); }}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Input
        label={t('auth.phone')}
        value={phone}
        onChangeText={(v) => { setPhone(v); clearError(); }}
        keyboardType="phone-pad"
      />
      <Input
        label={t('auth.password')}
        value={password}
        onChangeText={(v) => { setPassword(v.replace(/\D/g, '').slice(0, 4)); clearError(); }}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={4}
      />
      <Input
        label={t('auth.confirmPassword')}
        value={confirmPassword}
        onChangeText={(v) => { setConfirmPassword(v.replace(/\D/g, '').slice(0, 4)); clearError(); }}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={4}
      />

      {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

      <Button label={t('auth.signUp')} onPress={handleSubmit} loading={loading} disabled={!canSubmit} />

      <Text onPress={() => navigation.navigate('Login')} style={[styles.link, { color: colors.primary }]}>
        {t('auth.haveAccount')} {t('auth.signIn')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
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
