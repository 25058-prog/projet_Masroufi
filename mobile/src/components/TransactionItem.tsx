import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { Transaction } from '../types';
import { useSettingsStore } from '../store/useSettingsStore';
import { formatCurrency, formatDate, formatSignedAmount } from '../utils/format';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  food: 'restaurant',
  transport: 'car',
  housing: 'home',
  shopping: 'bag',
  education: 'book',
  health: 'heart',
  bills: 'document-text',
  entertainment: 'film',
  clothing: 'shirt',
  travel: 'airplane',
  maintenance: 'construct',
  other_expense: 'ellipsis-horizontal',
  salary: 'briefcase',
  business: 'storefront',
  freelance: 'laptop',
  gift: 'gift',
  investment: 'trending-up',
  other_income: 'ellipsis-horizontal',
};

export function TransactionItem({ transaction, onPress }: { transaction: Transaction; onPress?: () => void }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { language } = useSettingsStore();

  const isIncome = transaction.type === 'income';
  const isTransfer = transaction.type === 'transfer';
  const categoryKey = transaction.category?.name;
  const iconName = (categoryKey && ICONS[categoryKey]) || (isTransfer ? 'swap-horizontal' : 'wallet');

  const title = isTransfer
    ? t('transactions.type.transfer')
    : categoryKey
      ? t(`categories.${categoryKey}`)
      : transaction.description || t(`transactions.type.${transaction.type}`);

  // An expense is a normal, everyday transaction — it must not read as an alarm.
  // Only income (positive) and transfers (informational) get a semantic color;
  // expenses stay in the normal text color, per the design system's own rule.
  const iconColor = isIncome ? colors.success : isTransfer ? colors.info : colors.textSecondary;
  const iconBackground = isIncome ? colors.successBackground : isTransfer ? colors.infoBackground : colors.surfaceAlt;
  const amountColor = isIncome ? colors.success : colors.textPrimary;

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={[styles.iconWrap, { backgroundColor: iconBackground }]}>
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {formatDate(transaction.occurredAt, language)}
        </Text>
      </View>
      <Text style={[styles.amount, { color: amountColor }]}>
        {isTransfer
          ? formatCurrency(Number(transaction.amount), transaction.currency, language)
          : formatSignedAmount(Number(transaction.amount), transaction.currency, language, isIncome)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: spacing.sm,
  },
  info: {
    flex: 1,
  },
  title: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.base,
  },
  subtitle: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  amount: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.base,
  },
});
