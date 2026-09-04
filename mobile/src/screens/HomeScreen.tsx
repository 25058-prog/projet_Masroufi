import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button, TransactionItem, EmptyState } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, spacing } from '../theme/typography';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useStatisticsSummary } from '../hooks/useStatistics';
import { useTransactions } from '../hooks/useTransactions';
import { useSavingsGoals } from '../hooks/useSavingsGoals';
import { formatCurrency, formatSignedAmount } from '../utils/format';
import { RootStackParamList } from '../navigation/types';

export function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useAuthStore((s) => s.user);
  const { language, currency } = useSettingsStore();

  const { data: summary, refetch: refetchSummary } = useStatisticsSummary();
  const { data: recentTx, refetch: refetchTransactions } = useTransactions({
    limit: 5,
    sortBy: 'occurredAt',
    sortOrder: 'desc',
  });
  const { data: goals, refetch: refetchGoals } = useSavingsGoals();

  // Tapping back into the Home tab (or returning from another screen) always
  // pulls the latest numbers — important since the notification auto-capture
  // task can create transactions while this screen sits mounted but unfocused.
  useFocusEffect(
    useCallback(() => {
      refetchSummary();
      refetchTransactions();
      refetchGoals();
    }, [refetchSummary, refetchTransactions, refetchGoals]),
  );

  const isPrivate = user?.isPrivateMode;
  const balanceLabel = isPrivate ? '••••• ' + currency : formatCurrency(summary?.totalBalance ?? 0, currency, language);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: colors.textSecondary }]}>
          {t('dashboard.greeting')} {user?.firstName} 👋
        </Text>
      </View>

      <Card style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.balanceLabel}>{t('dashboard.totalBalance')}</Text>
        <Text style={styles.balanceValue}>{balanceLabel}</Text>
      </Card>

      <View style={styles.statsRow}>
        <Card style={[styles.statCard, { backgroundColor: colors.successBackground }]}>
          <Ionicons name="arrow-down-circle" size={20} color={colors.success} />
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('dashboard.incomeThisMonth')}</Text>
          <Text style={[styles.statValue, { color: colors.successText }]}>
            {formatSignedAmount(summary?.income ?? 0, currency, language, true)}
          </Text>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: colors.surface }]}>
          <Ionicons name="arrow-up-circle" size={20} color={colors.error} />
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('dashboard.expenseThisMonth')}</Text>
          <Text style={[styles.statValue, { color: colors.error }]}>
            {formatSignedAmount(summary?.expense ?? 0, currency, language, false)}
          </Text>
        </Card>
      </View>

      <Card style={[styles.savingsRow, { backgroundColor: colors.goldLight }]}>
        <Ionicons name="wallet" size={20} color={colors.gold} />
        <Text style={[styles.statLabel, { color: colors.textSecondary, flex: 1 }]}>{t('dashboard.savingsThisMonth')}</Text>
        <Text style={[styles.statValue, { color: colors.warningText }]}>
          {formatCurrency(summary?.savings ?? 0, currency, language)}
        </Text>
      </Card>

      <Button
        label={t('dashboard.addTransaction')}
        onPress={() => navigation.navigate('QuickAction')}
        style={styles.addButton}
      />

      {goals && goals.length > 0 ? (
        <>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('dashboard.savingsGoals')}</Text>
          <Card>
            {goals.slice(0, 3).map((goal) => {
              const percent = Math.round((Number(goal.currentAmount) / Number(goal.targetAmount)) * 100);
              return (
                <View key={goal.id} style={styles.goalRow}>
                  <Text style={[styles.goalName, { color: colors.textPrimary }]}>{goal.name}</Text>
                  <Text style={[styles.goalPercent, { color: colors.primary }]}>{percent}%</Text>
                </View>
              );
            })}
          </Card>
        </>
      ) : null}

      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('dashboard.recentTransactions')}</Text>
      <Card>
        {recentTx && recentTx.items.length > 0 ? (
          recentTx.items.map((tx) => (
            <TransactionItem key={tx.id} transaction={tx} onPress={() => navigation.navigate('TransactionDetail', { id: tx.id })} />
          ))
        ) : (
          <EmptyState icon="receipt-outline" message={t('dashboard.noTransactions')} />
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.md,
  },
  greeting: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.base,
  },
  balanceCard: {
    marginBottom: spacing.md,
  },
  balanceLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: '#F0FDF4',
  },
  balanceValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxxl,
    color: '#FFFFFF',
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  statCard: {
    flex: 1,
    gap: spacing.xs,
  },
  statLabel: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
  },
  statValue: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.base,
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  addButton: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  goalName: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
  },
  goalPercent: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.sm,
  },
});
