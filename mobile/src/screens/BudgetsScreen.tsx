import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Input, Button, ProgressBar, EmptyState } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { useBudgets, useCreateBudget } from '../hooks/useBudgets';
import { useCategories } from '../hooks/useCategories';
import { useSettingsStore } from '../store/useSettingsStore';
import { formatCurrency } from '../utils/format';

export function BudgetsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { language, currency } = useSettingsStore();

  const now = new Date();
  const { data: budgets } = useBudgets(now.getMonth() + 1, now.getFullYear());
  const { data: expenseCategories } = useCategories('expense');
  const createBudget = useCreateBudget();

  const [showForm, setShowForm] = useState(false);
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [amount, setAmount] = useState('');

  const budgetedCategoryIds = new Set((budgets ?? []).map((b) => b.categoryId));
  const availableCategories = (expenseCategories ?? []).filter((c) => !budgetedCategoryIds.has(c.id));

  const handleCreate = async () => {
    if (!categoryId || Number(amount) <= 0) return;
    await createBudget.mutateAsync({
      categoryId,
      amount: Number(amount),
      currency,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    });
    setAmount('');
    setCategoryId(undefined);
    setShowForm(false);
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t('budgets.title')}</Text>
        <Pressable onPress={() => setShowForm((v) => !v)}>
          <Ionicons name={showForm ? 'close' : 'add-circle'} size={28} color={colors.primary} />
        </Pressable>
      </View>

      {showForm ? (
        <Card style={styles.formCard}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('common.category')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {availableCategories.map((category) => {
              const selected = category.id === categoryId;
              return (
                <Pressable
                  key={category.id}
                  onPress={() => setCategoryId(category.id)}
                  style={[styles.chip, { backgroundColor: selected ? colors.primary : colors.surfaceAlt, borderColor: selected ? colors.primary : colors.border }]}
                >
                  <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium }}>
                    {t(`categories.${category.name}`)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <Input label={t('common.amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" />
          <Button label={t('common.save')} onPress={handleCreate} loading={createBudget.isPending} disabled={!categoryId || Number(amount) <= 0} />
        </Card>
      ) : null}

      {budgets && budgets.length > 0 ? (
        budgets.map((budget) => {
          const tone = budget.percentUsed >= 100 ? 'error' : budget.percentUsed >= 80 ? 'warning' : 'primary';
          return (
            <Card key={budget.id} style={styles.budgetCard}>
              <View style={styles.budgetHeader}>
                <Text style={[styles.categoryName, { color: colors.textPrimary }]}>{t(`categories.${budget.category.name}`)}</Text>
                <Text style={[styles.amounts, { color: colors.textSecondary }]}>
                  {t('budgets.spentOf', {
                    spent: formatCurrency(budget.spent, budget.currency, language),
                    limit: formatCurrency(Number(budget.amount), budget.currency, language),
                  })}
                </Text>
              </View>
              <ProgressBar percent={budget.percentUsed} tone={tone} />
            </Card>
          );
        })
      ) : (
        <EmptyState icon="pie-chart-outline" message={t('budgets.addBudget')} />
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
  label: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    marginBottom: spacing.xs,
  },
  chipRow: {
    height: 48,
    marginBottom: spacing.md,
  },
  chip: {
    height: 40,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    marginEnd: spacing.sm,
  },
  budgetCard: {
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryName: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.base,
  },
  amounts: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
  },
});
