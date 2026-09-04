import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Screen, Card, Button } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, spacing } from '../theme/typography';
import { transactionsApi } from '../services/transactionsApi';
import { useDeleteTransaction } from '../hooks/useTransactions';
import { useSettingsStore } from '../store/useSettingsStore';
import { formatCurrency, formatDate } from '../utils/format';
import { RootStackParamList } from '../navigation/types';

const SOURCE_APP_LABELS: Record<string, string> = {
  bankily: 'transactions.appBankily',
  masrvi: 'transactions.appMasrvi',
  sedad: 'transactions.appSedad',
  other: 'transactions.appOther',
};

export function TransactionDetailScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'TransactionDetail'>>();
  const { language } = useSettingsStore();
  const deleteTransaction = useDeleteTransaction();

  const { data: tx } = useQuery({
    queryKey: ['transactions', route.params.id],
    queryFn: () => transactionsApi.findOne(route.params.id),
  });

  if (!tx) return <Screen />;

  const handleDelete = async () => {
    await deleteTransaction.mutateAsync(tx.id);
    navigation.goBack();
  };

  const rows: Array<[string, string]> = [
    [t('common.amount'), formatCurrency(Number(tx.amount), tx.currency, language)],
    [t('common.date'), formatDate(tx.occurredAt, language)],
    [t('common.wallet'), tx.wallet.name],
  ];
  if (tx.category) rows.push([t('common.category'), t(`categories.${tx.category.name}`)]);
  if (tx.description) rows.push([t('common.description'), tx.description]);
  if (tx.location) rows.push([t('transactions.location'), tx.location]);
  if (tx.counterpartyName) rows.push([t('transactions.senderName'), tx.counterpartyName]);
  if (tx.counterpartyPhone) rows.push([t('transactions.senderPhone'), tx.counterpartyPhone]);
  if (tx.sourceApp) {
    const labelKey = SOURCE_APP_LABELS[tx.sourceApp];
    rows.push([t('transactions.sourceApp'), labelKey ? t(labelKey) : tx.sourceApp]);
  }

  return (
    <Screen>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{t('transactions.details')}</Text>
      <Card>
        {rows.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
            <Text style={[styles.value, { color: colors.textPrimary }]}>{value}</Text>
          </View>
        ))}
      </Card>

      {tx.type !== 'transfer' ? (
        <Button
          label={t('common.delete')}
          variant="danger"
          onPress={handleDelete}
          loading={deleteTransaction.isPending}
          style={styles.deleteButton}
        />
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  label: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
  },
  value: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
  },
  deleteButton: {
    marginTop: spacing.lg,
  },
});
