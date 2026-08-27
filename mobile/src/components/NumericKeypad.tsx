import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';

interface NumericKeypadProps {
  onPressDigit: (digit: string) => void;
  onBackspace: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'backspace'];

export function NumericKeypad({ onPressDigit, onBackspace }: NumericKeypadProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.grid}>
      {KEYS.map((key, index) => {
        if (key === '') return <View key={index} style={styles.key} />;

        if (key === 'backspace') {
          return (
            <Pressable key={index} onPress={onBackspace} style={styles.key}>
              <Ionicons name="backspace-outline" size={24} color={colors.textPrimary} />
            </Pressable>
          );
        }

        return (
          <Pressable
            key={index}
            onPress={() => onPressDigit(key)}
            style={({ pressed }) => [styles.key, pressed && { backgroundColor: colors.surfaceAlt }]}
          >
            <Text style={[styles.digit, { color: colors.textPrimary }]}>{key}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  key: {
    width: '33.33%',
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  digit: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.xxl,
  },
});
