import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRoute, RouteProp } from '@react-navigation/native';
import { Screen, Card, Input, Button, ProgressBar } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, spacing } from '../theme/typography';
import { useSavingsGoal, useContributeSavingsGoal } from '../hooks/useSavingsGoals';
import { useSettingsStore } from '../store/useSettingsStore';
import { formatCurrency, formatDate } from '../utils/format';
import { useToast } from '../components/Toast';
import { RootStackParamList } from '../navigation/types';

export function SavingsGoalDetailScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const route = useRoute<RouteProp<RootStackParamList, 'SavingsGoalDetail'>>();
  const { language } = useSettingsStore();
  const toast = useToast();

  const { data: goal } = useSavingsGoal(route.params.id);
  const contribute = useContributeSavingsGoal();
  const [amount, setAmount] = useState('');

  if (!goal) return <Screen />;

  const percent = Math.round((Number(goal.currentAmount) / Number(goal.targetAmount)) * 100);

  const handleContribute = async () => {
    if (Number(amount) <= 0) return;
    try {
      await contribute.mutateAsync({ id: goal.id, amount: Number(amount) });
      setAmount('');
      toast.show(t('common.success'), 'success');
    } catch {
      toast.show(t('common.error'), 'error');
    }
  };

  return (
    <Screen>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{goal.name}</Text>

      <Card style={styles.progressCard}>
        <ProgressBar percent={percent} tone="savings" />
        <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
          {formatCurrency(Number(goal.currentAmount), goal.currency, language)} / {formatCurrency(Number(goal.targetAmount), goal.currency, language)}
        </Text>
        <Text style={[styles.percentLabel, { color: colors.primary }]}>{t('savings.progress', { percent })}</Text>
      </Card>

      <Card style={styles.formCard}>
        <Input label={t('savings.contribute')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" />
        <Button label={t('savings.contribute')} onPress={handleContribute} loading={contribute.isPending} disabled={Number(amount) <= 0} />
      </Card>

      {goal.contributions && goal.contributions.length > 0 ? (
        <Card>
          {goal.contributions.map((c) => (
            <View key={c.id} style={styles.contributionRow}>
              <Text style={{ color: colors.textSecondary, fontFamily: fontFamily.regular, fontSize: fontSize.sm }}>
                {formatDate(c.createdAt, language)}
              </Text>
              <Text style={{ color: colors.success, fontFamily: fontFamily.semiBold, fontSize: fontSize.sm }}>
                +{formatCurrency(Number(c.amount), goal.currency, language)}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    marginBottom: spacing.md,
  },
  progressCard: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  progressLabel: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
  },
  percentLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.base,
  },
  formCard: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  contributionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
});
