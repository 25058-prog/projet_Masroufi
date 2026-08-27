import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen, Input, TransactionItem, EmptyState, Card } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { useTransactions } from '../hooks/useTransactions';
import { RootStackParamList } from '../navigation/types';

type FilterType = 'all' | 'income' | 'expense' | 'transfer';

export function TransactionsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useTransactions({
    type: filter === 'all' ? undefined : filter,
    search: search.trim() || undefined,
    limit: 50,
  });

  const filters: FilterType[] = ['all', 'income', 'expense', 'transfer'];

  return (
    <Screen scroll={false} style={styles.screen}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{t('transactions.title')}</Text>

      <Input placeholder={t('common.search')} value={search} onChangeText={setSearch} />

      <View style={styles.filterRow}>
        {filters.map((item) => {
          const selected = item === filter;
          return (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[
                styles.chip,
                { backgroundColor: selected ? colors.primary : colors.surfaceAlt, borderColor: selected ? colors.primary : colors.border },
              ]}
            >
              <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium, fontSize: fontSize.sm }}>
                {item === 'all' ? t('common.filter') : t(`transactions.type.${item}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={data?.items ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card style={styles.itemCard}>
            <TransactionItem transaction={item} onPress={() => navigation.navigate('TransactionDetail', { id: item.id })} />
          </Card>
        )}
        ListEmptyComponent={!isLoading ? <EmptyState icon="receipt-outline" message={t('dashboard.noTransactions')} /> : null}
        contentContainerStyle={styles.listContent}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingBottom: 0,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    marginBottom: spacing.md,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  itemCard: {
    marginBottom: spacing.sm,
    paddingVertical: spacing.xs,
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
});
