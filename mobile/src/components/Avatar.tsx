import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius } from '../theme/typography';

export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  const { colors } = useTheme();
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <View
      style={[
        styles.base,
        { width: size, height: size, borderRadius: radius.full, backgroundColor: colors.primaryMuted },
      ]}
    >
      <Text style={[styles.initials, { color: colors.primaryDark, fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fontFamily.bold,
  },
});
