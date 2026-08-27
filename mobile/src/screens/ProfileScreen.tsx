import React from 'react';
import { I18nManager, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Avatar } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, spacing } from '../theme/typography';
import { useAuthStore } from '../store/useAuthStore';
import { RootStackParamList } from '../navigation/types';

export function ProfileScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useAuthStore((s) => s.user);

  const menuItems: Array<{ key: string; icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }> = [
    { key: 'wallets', icon: 'wallet', label: t('wallets.title'), onPress: () => navigation.navigate('Wallets') },
    { key: 'budgets', icon: 'pie-chart', label: t('budgets.title'), onPress: () => navigation.navigate('Budgets') },
    { key: 'debts', icon: 'people', label: t('debts.title'), onPress: () => navigation.navigate('Debts') },
    { key: 'statistics', icon: 'stats-chart', label: t('statistics.title'), onPress: () => navigation.navigate('Statistics') },
    { key: 'settings', icon: 'settings', label: t('profile.settings'), onPress: () => navigation.navigate('Settings') },
  ];

  return (
    <Screen>
      <View style={styles.header}>
        <Avatar name={user ? `${user.firstName} ${user.lastName}` : '?'} size={64} />
        <Text style={[styles.name, { color: colors.textPrimary }]}>
          {user?.firstName} {user?.lastName}
        </Text>
        <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
      </View>

      <Card>
        {menuItems.map((item, index) => (
          <Pressable
            key={item.key}
            onPress={item.onPress}
            style={[styles.menuRow, index < menuItems.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
          >
            <Ionicons name={item.icon} size={20} color={colors.primary} />
            <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>{item.label}</Text>
            <Ionicons name={I18nManager.isRTL ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.textSecondary} />
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  name: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    marginTop: spacing.sm,
  },
  email: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  menuLabel: {
    flex: 1,
    fontFamily: fontFamily.medium,
    fontSize: fontSize.base,
  },
});
