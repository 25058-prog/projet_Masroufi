import { useQuery } from '@tanstack/react-query';
import { statisticsApi } from '../services/statisticsApi';

export function useStatisticsSummary(from?: string, to?: string) {
  return useQuery({ queryKey: ['statistics', 'summary', from, to], queryFn: () => statisticsApi.summary(from, to) });
}

export function useCategoryBreakdown(type: 'income' | 'expense', from?: string, to?: string) {
  return useQuery({
    queryKey: ['statistics', 'by-category', type, from, to],
    queryFn: () => statisticsApi.byCategory(type, from, to),
  });
}

export function useMonthlyEvolution(months = 6) {
  return useQuery({ queryKey: ['statistics', 'evolution', months], queryFn: () => statisticsApi.evolution(months) });
}
