import { apiClient } from './apiClient';
import { SavingsGoal } from '../types';

export const savingsApi = {
  findAll: () => apiClient.get<SavingsGoal[]>('/savings-goals').then((r) => r.data),

  findOne: (id: string) => apiClient.get<SavingsGoal>(`/savings-goals/${id}`).then((r) => r.data),

  create: (data: { name: string; icon?: string; targetAmount: number; currency?: string; targetDate?: string }) =>
    apiClient.post<SavingsGoal>('/savings-goals', data).then((r) => r.data),

  update: (id: string, data: Partial<{ name: string; icon: string; targetAmount: number; targetDate: string }>) =>
    apiClient.patch<SavingsGoal>(`/savings-goals/${id}`, data).then((r) => r.data),

  remove: (id: string) => apiClient.delete(`/savings-goals/${id}`).then((r) => r.data),

  contribute: (id: string, data: { amount: number; note?: string }) =>
    apiClient.post<SavingsGoal>(`/savings-goals/${id}/contribute`, data).then((r) => r.data),
};
