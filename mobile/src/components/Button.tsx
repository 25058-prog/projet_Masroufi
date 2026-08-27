import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export function Button({ label, onPress, variant = 'primary', disabled, loading, style }: ButtonProps) {
  const { colors } = useTheme();
  const isDisabled = !!(disabled || loading);

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => {
        if (isDisabled) {
          return [styles.base, { backgroundColor: colors.disabledBackground, borderColor: 'transparent' }, style];
        }

        const palette = {
          primary: {
            backgroundColor: pressed ? colors.primaryDark : colors.primary,
            borderColor: 'transparent',
          },
          secondary: {
            backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
            borderColor: colors.primary,
          },
          danger: {
            backgroundColor: pressed ? colors.errorText : colors.error,
            borderColor: 'transparent',
          },
          ghost: {
            backgroundColor: pressed ? colors.surfaceAlt : 'transparent',
            borderColor: 'transparent',
          },
        }[variant];

        return [styles.base, palette, style];
      }}
    >
      {loading ? (
        <ActivityIndicator color={textColorFor(variant, colors, isDisabled)} />
      ) : (
        <Text style={[styles.label, { color: textColorFor(variant, colors, isDisabled) }]}>{label}</Text>
      )}
    </Pressable>
  );
}

function textColorFor(
  variant: Variant,
  colors: ReturnType<typeof useTheme>['colors'],
  isDisabled: boolean,
): string {
  if (isDisabled) return colors.disabledText;
  return {
    primary: colors.white,
    secondary: colors.primaryDark,
    danger: colors.white,
    ghost: colors.primary,
  }[variant];
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  label: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.base,
  },
});
