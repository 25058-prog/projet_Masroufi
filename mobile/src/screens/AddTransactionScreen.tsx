import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen, Input, Button, EmptyState } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { useCategories } from '../hooks/useCategories';
import { useWallets } from '../hooks/useWallets';
import { useCreateTransaction } from '../hooks/useTransactions';
import { useToast } from '../components/Toast';
import { RootStackParamList } from '../navigation/types';

export function AddTransactionScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'AddTransaction'>>();
  const { type } = route.params;
  const toast = useToast();

  const { data: categories } = useCategories(type);
  const { data: wallets, isLoading: walletsLoading } = useWallets();
  const createTransaction = useCreateTransaction();

  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [walletId, setWalletId] = useState<string | undefined>();
  const [description, setDescription] = useState('');

  React.useEffect(() => {
    if (wallets && wallets.length > 0 && !walletId) setWalletId(wallets[0].id);
  }, [wallets, walletId]);

  const isIncome = type === 'income';
  const numericAmount = Number(amount);
  const canSubmit = numericAmount > 0 && !!walletId;

  const handleSubmit = async () => {
    if (!walletId) return;
    try {
      await createTransaction.mutateAsync({
        walletId,
        categoryId,
        type,
        amount: numericAmount,
        description: description.trim() || undefined,
      });
      toast.show(t('common.success'), 'success');
      navigation.goBack();
    } catch {
      toast.show(t('common.error'), 'error');
    }
  };

  if (!walletsLoading && wallets && wallets.length === 0) {
    return (
      <Screen>
        <Text style={[styles.title, { color: isIncome ? colors.success : colors.error }]}>
          {isIncome ? t('transactions.addIncome') : t('transactions.addExpense')}
        </Text>
        <EmptyState icon="wallet-outline" message={t('wallets.addWallet')} />
        <Button label={t('wallets.addWallet')} onPress={() => navigation.navigate('Wallets')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={[styles.title, { color: isIncome ? colors.success : colors.error }]}>
        {isIncome ? t('transactions.addIncome') : t('transactions.addExpense')}
      </Text>

      <Input
        label={t('common.amount')}
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0.00"
      />

      <Text style={[styles.label, { color: colors.textSecondary }]}>{t('common.wallet')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {(wallets ?? []).map((wallet) => {
          const selected = wallet.id === walletId;
          return (
            <Pressable
              key={wallet.id}
              onPress={() => setWalletId(wallet.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                  borderColor: selected ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium }}>
                {wallet.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={[styles.label, { color: colors.textSecondary }]}>{t('common.category')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {(categories ?? []).map((category) => {
          const selected = category.id === categoryId;
          return (
            <Pressable
              key={category.id}
              onPress={() => setCategoryId(category.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                  borderColor: selected ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium }}>
                {t(`categories.${category.name}`)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Input
        label={`${t('common.description')} (${t('common.optional')})`}
        value={description}
        onChangeText={setDescription}
      />

      <Button
        label={t('common.save')}
        onPress={handleSubmit}
        loading={createTransaction.isPending}
        disabled={!canSubmit}
        style={styles.submit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    marginBottom: spacing.lg,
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
  submit: {
    marginTop: spacing.md,
  },
});
