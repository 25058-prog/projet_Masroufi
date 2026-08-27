import { apiClient } from './apiClient';
import { CategoryBreakdown, MonthlyEvolution, StatisticsSummary } from '../types';

export const statisticsApi = {
  summary: (from?: string, to?: string) =>
    apiClient.get<StatisticsSummary>('/statistics/summary', { params: { from, to } }).then((r) => r.data),

  byCategory: (type: 'income' | 'expense', from?: string, to?: string) =>
    apiClient.get<CategoryBreakdown[]>('/statistics/by-category', { params: { type, from, to } }).then((r) => r.data),

  evolution: (months = 6) =>
    apiClient.get<MonthlyEvolution[]>('/statistics/evolution', { params: { months } }).then((r) => r.data),
};
