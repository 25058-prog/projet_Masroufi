import { apiClient } from './apiClient';
import { Budget } from '../types';

export const budgetsApi = {
  findAll: (month?: number, year?: number) =>
    apiClient.get<Budget[]>('/budgets', { params: { month, year } }).then((r) => r.data),

  create: (data: { categoryId: string; amount: number; currency?: string; month: number; year: number }) =>
    apiClient.post<Budget>('/budgets', data).then((r) => r.data),

  update: (id: string, data: Partial<{ amount: number; currency: string }>) =>
    apiClient.patch<Budget>(`/budgets/${id}`, data).then((r) => r.data),

  remove: (id: string) => apiClient.delete(`/budgets/${id}`).then((r) => r.data),
};
