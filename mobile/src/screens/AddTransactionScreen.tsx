import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Clipboard from 'expo-clipboard';
import { Screen, Input, Button, EmptyState } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { useCategories } from '../hooks/useCategories';
import { useWallets } from '../hooks/useWallets';
import { useCreateTransaction } from '../hooks/useTransactions';
import { useToast } from '../components/Toast';
import { parseMoneyMessage } from '../utils/parseMoneyMessage';
import { RootStackParamList } from '../navigation/types';

const SOURCE_APPS: { key: string; labelKey: string }[] = [
  { key: 'bankily', labelKey: 'transactions.appBankily' },
  { key: 'masrvi', labelKey: 'transactions.appMasrvi' },
  { key: 'sedad', labelKey: 'transactions.appSedad' },
  { key: 'other', labelKey: 'transactions.appOther' },
];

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
  const [counterpartyName, setCounterpartyName] = useState('');
  const [counterpartyPhone, setCounterpartyPhone] = useState('');
  const [sourceApp, setSourceApp] = useState<string | undefined>();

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
        counterpartyName: isIncome ? counterpartyName.trim() || undefined : undefined,
        counterpartyPhone: isIncome ? counterpartyPhone.trim() || undefined : undefined,
        sourceApp: isIncome ? sourceApp : undefined,
      });
      toast.show(t('common.success'), 'success');
      navigation.goBack();
    } catch {
      toast.show(t('common.error'), 'error');
    }
  };

  const handlePasteFromMessage = async () => {
    const text = await Clipboard.getStringAsync();
    if (!text) return;

    const { amount: parsedAmount, phone } = parseMoneyMessage(text);
    if (parsedAmount) {
      setAmount(String(parsedAmount));
      toast.show(t('transactions.pastedFound'), 'success');
    } else {
      toast.show(t('transactions.pastedNoAmount'), 'info');
    }
    if (phone) setCounterpartyPhone(phone);
    setDescription(text.slice(0, 200));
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

      {isIncome ? (
        <Button
          label={t('transactions.pasteFromMessage')}
          variant="secondary"
          onPress={handlePasteFromMessage}
          style={styles.pasteButton}
        />
      ) : null}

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

      {isIncome ? (
        <>
          <Input label={t('transactions.senderName')} value={counterpartyName} onChangeText={setCounterpartyName} />
          <Input
            label={t('transactions.senderPhone')}
            value={counterpartyPhone}
            onChangeText={setCounterpartyPhone}
            keyboardType="phone-pad"
          />

          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('transactions.sourceApp')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {SOURCE_APPS.map((app) => {
              const selected = app.key === sourceApp;
              return (
                <Pressable
                  key={app.key}
                  onPress={() => setSourceApp(selected ? undefined : app.key)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium }}>
                    {t(app.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </>
      ) : null}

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
  pasteButton: {
    marginBottom: spacing.md,
  },
});
