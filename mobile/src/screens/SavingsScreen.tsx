import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Input, Button, ProgressBar, EmptyState } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, spacing } from '../theme/typography';
import { useSavingsGoals, useCreateSavingsGoal } from '../hooks/useSavingsGoals';
import { useSettingsStore } from '../store/useSettingsStore';
import { formatCurrency } from '../utils/format';
import { RootStackParamList } from '../navigation/types';

export function SavingsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { language, currency } = useSettingsStore();

  const { data: goals } = useSavingsGoals();
  const createGoal = useCreateSavingsGoal();

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');

  const handleCreate = async () => {
    if (!name.trim() || Number(targetAmount) <= 0) return;
    await createGoal.mutateAsync({ name: name.trim(), targetAmount: Number(targetAmount), currency });
    setName('');
    setTargetAmount('');
    setShowForm(false);
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t('savings.title')}</Text>
        <Pressable onPress={() => setShowForm((v) => !v)}>
          <Ionicons name={showForm ? 'close' : 'add-circle'} size={28} color={colors.primary} />
        </Pressable>
      </View>

      {showForm ? (
        <Card style={styles.formCard}>
          <Input label={t('common.name')} value={name} onChangeText={setName} placeholder={t('savings.addGoal')} />
          <Input label={t('common.amount')} value={targetAmount} onChangeText={setTargetAmount} keyboardType="decimal-pad" placeholder="0.00" />
          <Button label={t('common.save')} onPress={handleCreate} loading={createGoal.isPending} disabled={!name.trim() || Number(targetAmount) <= 0} />
        </Card>
      ) : null}

      {goals && goals.length > 0 ? (
        goals.map((goal) => {
          const percent = Math.round((Number(goal.currentAmount) / Number(goal.targetAmount)) * 100);
          return (
            <Pressable key={goal.id} onPress={() => navigation.navigate('SavingsGoalDetail', { id: goal.id })}>
              <Card style={styles.goalCard}>
                <View style={styles.goalHeader}>
                  <Text style={[styles.goalName, { color: colors.textPrimary }]}>{goal.name}</Text>
                  <Text style={[styles.goalPercent, { color: colors.primary }]}>{t('savings.progress', { percent })}</Text>
                </View>
                <ProgressBar percent={percent} tone="savings" />
                <Text style={[styles.goalAmounts, { color: colors.textSecondary }]}>
                  {formatCurrency(Number(goal.currentAmount), goal.currency, language)} / {formatCurrency(Number(goal.targetAmount), goal.currency, language)}
                </Text>
              </Card>
            </Pressable>
          );
        })
      ) : (
        <EmptyState icon="flag-outline" message={t('savings.addGoal')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
  },
  formCard: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  goalCard: {
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalName: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.base,
  },
  goalPercent: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.sm,
  },
  goalAmounts: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
  },
});
