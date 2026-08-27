import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { radius } from '../theme/typography';

type ProgressTone = 'primary' | 'savings' | 'warning' | 'error';

export function ProgressBar({ percent, tone = 'primary' }: { percent: number; tone?: ProgressTone }) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(100, percent));

  const fillColor = {
    primary: colors.primary,
    savings: colors.primaryLight,
    warning: colors.warning,
    error: colors.error,
  }[tone];

  return (
    <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
      <View style={[styles.fill, { width: `${clamped}%`, backgroundColor: fillColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 10,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
});
