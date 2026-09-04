import { apiClient } from './apiClient';
import { PaginatedResponse, Transaction } from '../types';

export interface TransactionQuery {
  walletId?: string;
  categoryId?: string;
  type?: 'income' | 'expense' | 'transfer';
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'occurredAt' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export const transactionsApi = {
  findAll: (query: TransactionQuery = {}) =>
    apiClient.get<PaginatedResponse<Transaction>>('/transactions', { params: query }).then((r) => r.data),

  findOne: (id: string) => apiClient.get<Transaction>(`/transactions/${id}`).then((r) => r.data),

  create: (data: {
    walletId: string;
    categoryId?: string;
    type: 'income' | 'expense';
    amount: number;
    description?: string;
    location?: string;
    counterpartyName?: string;
    counterpartyPhone?: string;
    sourceApp?: string;
    occurredAt?: string;
  }) => apiClient.post<Transaction>('/transactions', data).then((r) => r.data),

  update: (id: string, data: Partial<{ walletId: string; categoryId: string; amount: number; description: string; occurredAt: string }>) =>
    apiClient.patch<Transaction>(`/transactions/${id}`, data).then((r) => r.data),

  remove: (id: string) => apiClient.delete(`/transactions/${id}`).then((r) => r.data),
};
