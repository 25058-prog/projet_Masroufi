import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen, Card, ProgressBar, EmptyState } from '../components';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { useCategoryBreakdown, useMonthlyEvolution } from '../hooks/useStatistics';
import { useSettingsStore } from '../store/useSettingsStore';
import { formatCurrency } from '../utils/format';

export function StatisticsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { language, currency } = useSettingsStore();

  const [type, setType] = useState<'expense' | 'income'>('expense');
  const { data: breakdown } = useCategoryBreakdown(type);
  const { data: evolution } = useMonthlyEvolution(6);

  const maxEvolutionValue = Math.max(1, ...(evolution ?? []).flatMap((m) => [m.income, m.expense]));
  const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <Screen>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{t('statistics.title')}</Text>

      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('statistics.evolution')}</Text>
      <Card style={styles.evolutionCard}>
        <View style={styles.evolutionRow}>
          {(evolution ?? []).map((month) => (
            <View key={`${month.year}-${month.month}`} style={styles.evolutionBarGroup}>
              <View style={styles.barPair}>
                <View
                  style={[
                    styles.bar,
                    { height: (month.income / maxEvolutionValue) * 90, backgroundColor: colors.success },
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    { height: (month.expense / maxEvolutionValue) * 90, backgroundColor: colors.error },
                  ]}
                />
              </View>
              <Text style={[styles.evolutionLabel, { color: colors.textSecondary }]}>{monthNames[month.month]}</Text>
            </View>
          ))}
        </View>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
            <Text style={{ color: colors.textSecondary, fontSize: fontSize.xs }}>{t('transactions.type.income')}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.error }]} />
            <Text style={{ color: colors.textSecondary, fontSize: fontSize.xs }}>{t('transactions.type.expense')}</Text>
          </View>
        </View>
      </Card>

      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('statistics.byCategory')}</Text>
        <View style={styles.typeToggle}>
          {(['expense', 'income'] as const).map((item) => {
            const selected = item === type;
            return (
              <Pressable
                key={item}
                onPress={() => setType(item)}
                style={[styles.toggleChip, { backgroundColor: selected ? colors.primary : colors.surfaceAlt }]}
              >
                <Text style={{ color: selected ? colors.white : colors.textPrimary, fontFamily: fontFamily.medium, fontSize: fontSize.xs }}>
                  {t(`transactions.type.${item}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Card>
        {breakdown && breakdown.length > 0 ? (
          breakdown.map((item) => (
            <View key={item.categoryId ?? item.categoryName} style={styles.categoryRow}>
              <View style={styles.categoryHeader}>
                <Text style={[styles.categoryName, { color: colors.textPrimary }]}>{t(`categories.${item.categoryName}`, item.categoryName)}</Text>
                <Text style={[styles.categoryAmount, { color: colors.textSecondary }]}>
                  {formatCurrency(item.amount, currency, language)} · {item.percent}%
                </Text>
              </View>
              <ProgressBar percent={item.percent} />
            </View>
          ))
        ) : (
          <EmptyState icon="bar-chart-outline" message={t('common.comingSoon')} />
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    marginBottom: spacing.sm,
  },
  evolutionCard: {
    marginBottom: spacing.lg,
  },
  evolutionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 110,
  },
  evolutionBarGroup: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  barPair: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 90,
  },
  bar: {
    width: 8,
    borderRadius: radius.sm,
    minHeight: 2,
  },
  evolutionLabel: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeToggle: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  toggleChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  categoryRow: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryName: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
  },
  categoryAmount: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
  },
});
