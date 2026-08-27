import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PinDots, NumericKeypad } from '../../components';
import { useTheme } from '../../theme/ThemeProvider';
import { fontFamily, fontSize, spacing } from '../../theme/typography';
import { useSecurityStore } from '../../store/useSecurityStore';
import { useToast } from '../../components/Toast';

const PIN_LENGTH = 4;

export function SetPinScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const toast = useToast();
  const setPin = useSecurityStore((s) => s.setPin);

  const [stage, setStage] = useState<'create' | 'confirm'>('create');
  const [firstPin, setFirstPin] = useState('');
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleDigit = async (digit: string) => {
    if (input.length >= PIN_LENGTH) return;
    const next = input + digit;
    setInput(next);
    setError('');

    if (next.length === PIN_LENGTH) {
      if (stage === 'create') {
        setTimeout(() => {
          setFirstPin(next);
          setInput('');
          setStage('confirm');
        }, 150);
      } else {
        if (next === firstPin) {
          await setPin(next);
          toast.show(t('security.pinSetSuccess'), 'success');
          navigation.goBack();
        } else {
          setError(t('security.pinMismatch'));
          setTimeout(() => {
            setInput('');
            setFirstPin('');
            setStage('create');
          }, 400);
        }
      }
    }
  };

  const handleBackspace = () => setInput((prev) => prev.slice(0, -1));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {stage === 'create' ? t('security.createPin') : t('security.confirmPin')}
        </Text>
        <PinDots length={PIN_LENGTH} filled={input.length} />
        {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
      </View>
      <NumericKeypad onPressDigit={handleDigit} onBackspace={handleBackspace} />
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
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  title: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    textAlign: 'center',
  },
  error: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
  },
});
