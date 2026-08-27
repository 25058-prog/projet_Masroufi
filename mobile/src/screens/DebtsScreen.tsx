import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Input, Button, Badge, EmptyState } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { useDebts, useCreateDebt, useRecordDebtPayment } from '../hooks/useDebts';
import { useSettingsStore } from '../store/useSettingsStore';
import { formatCurrency, formatDate } from '../utils/format';
import { DebtDirection, DebtStatus } from '../types';

const STATUS_TONE: Record<DebtStatus, 'success' | 'warning' | 'neutral'> = {
  paid: 'success',
  partially_paid: 'warning',
  pending: 'neutral',
};

export function DebtsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { language, currency } = useSettingsStore();

  const [direction, setDirection] = useState<DebtDirection>('owed_to_me');
  const { data: debts } = useDebts(direction);
  const createDebt = useCreateDebt();
  const recordPayment = useRecordDebtPayment();

  const [showForm, setShowForm] = useState(false);
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');

  const handleCreate = async () => {
    if (!personName.trim() || Number(amount) <= 0) return;
    await createDebt.mutateAsync({ personName: personName.trim(), direction, amount: Number(amount), currency });
    setPersonName('');
    setAmount('');
    setShowForm(false);
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t('debts.title')}</Text>
        <Pressable onPress={() => setShowForm((v) => !v)}>
          <Ionicons name={showForm ? 'close' : 'add-circle'} size={28} color={colors.primary} />
        </Pressable>
      </View>

      <View style={styles.tabRow}>
        {(['owed_to_me', 'i_owe'] as DebtDirection[]).map((item) => {
          const selected = item === direction;
          return (
            <Pressable
              key={item}
              onPress={() => setDirection(item)}
              style={[styles.tab, { backgroundColor: selected ? colors.primary : colors.surfaceAlt, borderColor: selected ? colors.primary : colors.border }]}
            >
              <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.semiBold }}>
                {item === 'owed_to_me' ? t('debts.owedToMe') : t('debts.iOwe')}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {showForm ? (
        <Card style={styles.formCard}>
          <Input label={t('debts.person')} value={personName} onChangeText={setPersonName} />
          <Input label={t('common.amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" />
          <Button label={t('common.save')} onPress={handleCreate} loading={createDebt.isPending} disabled={!personName.trim() || Number(amount) <= 0} />
        </Card>
      ) : null}

      {debts && debts.length > 0 ? (
        debts.map((debt) => {
          const remaining = Number(debt.amount) - Number(debt.paidAmount);
          const isUrgent = debt.status !== 'paid' && !!debt.dueDate && new Date(debt.dueDate) < new Date();
          const amountColor = isUrgent
            ? colors.error
            : debt.direction === 'owed_to_me'
              ? colors.primary
              : colors.warning;

          return (
            <Card key={debt.id} style={styles.debtCard}>
              <View style={styles.debtHeader}>
                <Text style={[styles.personName, { color: colors.textPrimary }]}>{debt.personName}</Text>
                <Badge label={t(`debts.status.${debt.status}`)} tone={STATUS_TONE[debt.status]} />
              </View>
              <Text style={[styles.amount, { color: amountColor }]}>
                {formatCurrency(remaining, debt.currency, language)}
                <Text style={{ color: colors.textSecondary, fontFamily: fontFamily.regular, fontSize: fontSize.xs }}>
                  {' '}
                  / {formatCurrency(Number(debt.amount), debt.currency, language)}
                </Text>
              </Text>
              {debt.dueDate ? (
                <Text style={[styles.dueDate, { color: isUrgent ? colors.error : colors.textSecondary }]}>
                  {t('debts.dueDate')}: {formatDate(debt.dueDate, language)}
                </Text>
              ) : null}
              {debt.status !== 'paid' ? (
                <Button
                  label={t('debts.recordPayment')}
                  variant="secondary"
                  onPress={() => recordPayment.mutate({ id: debt.id, amount: remaining })}
                  loading={recordPayment.isPending}
                  style={styles.payButton}
                />
              ) : null}
            </Card>
          );
        })
      ) : (
        <EmptyState icon="people-outline" message={t('debts.addDebt')} />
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
  tabRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  formCard: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  debtCard: {
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  debtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  personName: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.base,
  },
  amount: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
  },
  dueDate: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
  },
  payButton: {
    marginTop: spacing.xs,
  },
});
