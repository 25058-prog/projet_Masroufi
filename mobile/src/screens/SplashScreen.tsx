import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, spacing } from '../theme/typography';

export function SplashScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      <Text style={styles.wordmark}>{t('common.appName')}</Text>
      <Text style={styles.slogan}>{t('common.slogan')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  wordmark: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxxl,
    color: '#FFFFFF',
  },
  slogan: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
    color: '#F0FDF4',
  },
});
