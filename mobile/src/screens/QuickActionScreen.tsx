import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { RootStackParamList } from '../navigation/types';

export function QuickActionScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const actions: Array<{ key: string; icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; tone: string }> = [
    {
      key: 'income',
      icon: 'add-circle',
      label: t('quickAction.addIncome'),
      tone: colors.success,
      onPress: () => navigation.replace('AddTransaction', { type: 'income' }),
    },
    {
      key: 'expense',
      icon: 'remove-circle',
      label: t('quickAction.addExpense'),
      tone: colors.error,
      onPress: () => navigation.replace('AddTransaction', { type: 'expense' }),
    },
    {
      key: 'transfer',
      icon: 'swap-horizontal',
      label: t('quickAction.transfer'),
      tone: colors.info,
      onPress: () => navigation.replace('WalletTransfer'),
    },
    {
      key: 'debt',
      icon: 'people',
      label: t('quickAction.debt'),
      tone: colors.deepBlue,
      onPress: () => navigation.replace('Debts'),
    },
  ];

  return (
    <View style={styles.root}>
      <Pressable style={styles.backdrop} onPress={() => navigation.goBack()} />
      <SafeAreaView style={[styles.sheet, { backgroundColor: colors.surface }]} edges={['bottom']}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t('quickAction.title')}</Text>
        <View style={styles.grid}>
          {actions.map((action) => (
            <Pressable key={action.key} onPress={action.onPress} style={styles.actionItem}>
              <View style={[styles.iconWrap, { backgroundColor: `${action.tone}1A` }]}>
                <Ionicons name={action.icon} size={26} color={action.tone} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  sheet: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.full,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  actionItem: {
    width: '47%',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
});
