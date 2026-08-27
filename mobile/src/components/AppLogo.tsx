import React from 'react';
import { Image, StyleSheet } from 'react-native';

export function AppLogo({ size = 88 }: { size?: number }) {
  return (
    <Image source={require('../assets/icon.png')} style={[styles.logo, { width: size, height: size }]} resizeMode="contain" />
  );
}

const styles = StyleSheet.create({
  logo: {
    alignSelf: 'center',
  },
});
