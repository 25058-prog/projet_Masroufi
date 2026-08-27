import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';

type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'premium';

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const { colors } = useTheme();

  const { background, text } = {
    success: { background: colors.successBackground, text: colors.successText },
    warning: { background: colors.warningBackground, text: colors.warningText },
    error: { background: colors.errorBackground, text: colors.errorText },
    info: { background: colors.infoBackground, text: colors.infoText },
    premium: { background: colors.goldLight, text: colors.warningText },
    neutral: { background: colors.surfaceAlt, text: colors.textSecondary },
  }[tone];

  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.xs,
  },
});
