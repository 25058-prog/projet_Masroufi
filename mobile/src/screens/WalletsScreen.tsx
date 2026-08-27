import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Input, Button, EmptyState } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { useWallets, useCreateWallet } from '../hooks/useWallets';
import { useSettingsStore } from '../store/useSettingsStore';
import { formatCurrency } from '../utils/format';
import { WalletType } from '../types';
import { RootStackParamList } from '../navigation/types';

const WALLET_TYPES: WalletType[] = ['cash', 'bank', 'mobile_money', 'card'];
const WALLET_ICONS: Record<WalletType, keyof typeof Ionicons.glyphMap> = {
  cash: 'cash',
  bank: 'business',
  mobile_money: 'phone-portrait',
  card: 'card',
};

function useWalletColors() {
  const { colors } = useTheme();
  return {
    cash: { icon: colors.primaryLight, background: colors.successBackground },
    bank: { icon: colors.info, background: colors.infoBackground },
    mobile_money: { icon: colors.gold, background: colors.goldLight },
    card: { icon: colors.primary, background: colors.successBackground },
  } satisfies Record<WalletType, { icon: string; background: string }>;
}

export function WalletsScreen() {
  const { colors } = useTheme();
  const walletColors = useWalletColors();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { language, currency } = useSettingsStore();

  const { data: wallets } = useWallets();
  const createWallet = useCreateWallet();

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<WalletType>('cash');
  const [balance, setBalance] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createWallet.mutateAsync({ name: name.trim(), type, currency, balance: Number(balance) || 0 });
    setName('');
    setBalance('');
    setShowForm(false);
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t('wallets.title')}</Text>
        <Pressable onPress={() => setShowForm((v) => !v)}>
          <Ionicons name={showForm ? 'close' : 'add-circle'} size={28} color={colors.primary} />
        </Pressable>
      </View>

      <Button label={t('wallets.transfer')} variant="secondary" onPress={() => navigation.navigate('WalletTransfer')} style={styles.transferButton} />

      {showForm ? (
        <Card style={styles.formCard}>
          <Input label={t('common.name')} value={name} onChangeText={setName} placeholder={t('wallets.addWallet')} />
          <View style={styles.typeRow}>
            {WALLET_TYPES.map((item) => {
              const selected = item === type;
              return (
                <Pressable
                  key={item}
                  onPress={() => setType(item)}
                  style={[styles.typeChip, { backgroundColor: selected ? colors.primary : colors.surfaceAlt, borderColor: selected ? colors.primary : colors.border }]}
                >
                  <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium, fontSize: fontSize.xs }}>
                    {t(`wallets.type.${item}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Input label={t('wallets.balance')} value={balance} onChangeText={setBalance} keyboardType="decimal-pad" placeholder="0.00" />
          <Button label={t('common.save')} onPress={handleCreate} loading={createWallet.isPending} disabled={!name.trim()} />
        </Card>
      ) : null}

      {wallets && wallets.length > 0 ? (
        wallets.map((wallet) => (
          <Card key={wallet.id} style={styles.walletCard}>
            <View style={[styles.iconWrap, { backgroundColor: walletColors[wallet.type].background }]}>
              <Ionicons name={WALLET_ICONS[wallet.type]} size={22} color={walletColors[wallet.type].icon} />
            </View>
            <View style={styles.walletInfo}>
              <Text style={[styles.walletName, { color: colors.textPrimary }]}>{wallet.name}</Text>
              <Text style={[styles.walletType, { color: colors.textSecondary }]}>{t(`wallets.type.${wallet.type}`)}</Text>
            </View>
            <Text style={[styles.walletBalance, { color: colors.textPrimary }]}>
              {formatCurrency(Number(wallet.balance), wallet.currency, language)}
            </Text>
          </Card>
        ))
      ) : (
        <EmptyState icon="wallet-outline" message={t('wallets.addWallet')} />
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
  transferButton: {
    marginBottom: spacing.md,
  },
  formCard: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  typeChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  walletCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletInfo: {
    flex: 1,
  },
  walletName: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.base,
  },
  walletType: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
  },
  walletBalance: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.base,
  },
});
