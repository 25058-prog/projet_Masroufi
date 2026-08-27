import { apiClient } from './apiClient';
import { Debt, DebtDirection } from '../types';

export const debtsApi = {
  findAll: (direction?: DebtDirection) =>
    apiClient.get<Debt[]>('/debts', { params: { direction } }).then((r) => r.data),

  create: (data: { personName: string; direction: DebtDirection; amount: number; currency?: string; dueDate?: string; notes?: string }) =>
    apiClient.post<Debt>('/debts', data).then((r) => r.data),

  update: (id: string, data: Partial<{ personName: string; amount: number; dueDate: string; notes: string }>) =>
    apiClient.patch<Debt>(`/debts/${id}`, data).then((r) => r.data),

  remove: (id: string) => apiClient.delete(`/debts/${id}`).then((r) => r.data),

  recordPayment: (id: string, amount: number) =>
    apiClient.post<Debt>(`/debts/${id}/payments`, { amount }).then((r) => r.data),
};
