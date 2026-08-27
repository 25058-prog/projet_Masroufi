import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen, Input, Button, EmptyState } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { useWallets, useTransferBetweenWallets } from '../hooks/useWallets';
import { useToast } from '../components/Toast';
import { RootStackParamList } from '../navigation/types';

export function WalletTransferScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const toast = useToast();

  const { data: wallets } = useWallets();
  const transfer = useTransferBetweenWallets();

  const [fromWalletId, setFromWalletId] = useState<string | undefined>();
  const [toWalletId, setToWalletId] = useState<string | undefined>();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  React.useEffect(() => {
    if (wallets && wallets.length > 1) {
      if (!fromWalletId) setFromWalletId(wallets[0].id);
      if (!toWalletId) setToWalletId(wallets[1].id);
    }
  }, [wallets, fromWalletId, toWalletId]);

  const canSubmit = !!fromWalletId && !!toWalletId && fromWalletId !== toWalletId && Number(amount) > 0;

  const handleSubmit = async () => {
    if (!fromWalletId || !toWalletId) return;
    try {
      await transfer.mutateAsync({ fromWalletId, toWalletId, amount: Number(amount), description: description.trim() || undefined });
      toast.show(t('common.success'), 'success');
      navigation.goBack();
    } catch {
      toast.show(t('common.error'), 'error');
    }
  };

  const renderWalletChips = (selectedId: string | undefined, onSelect: (id: string) => void) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
      {(wallets ?? []).map((wallet) => {
        const selected = wallet.id === selectedId;
        return (
          <Pressable
            key={wallet.id}
            onPress={() => onSelect(wallet.id)}
            style={[styles.chip, { backgroundColor: selected ? colors.primary : colors.surfaceAlt, borderColor: selected ? colors.primary : colors.border }]}
          >
            <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium }}>{wallet.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  if (!wallets || wallets.length < 2) {
    return (
      <Screen>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t('wallets.transfer')}</Text>
        <EmptyState icon="wallet-outline" message={t('wallets.addWallet')} />
        <Button label={t('wallets.addWallet')} onPress={() => navigation.navigate('Wallets')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{t('wallets.transfer')}</Text>

      <Text style={[styles.label, { color: colors.textSecondary }]}>{t('wallets.from')}</Text>
      {renderWalletChips(fromWalletId, setFromWalletId)}

      <Text style={[styles.label, { color: colors.textSecondary }]}>{t('wallets.to')}</Text>
      {renderWalletChips(toWalletId, setToWalletId)}

      <Input label={t('common.amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" />
      <Input label={`${t('common.description')} (${t('common.optional')})`} value={description} onChangeText={setDescription} />

      <Button label={t('common.save')} onPress={handleSubmit} loading={transfer.isPending} disabled={!canSubmit} />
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
});
