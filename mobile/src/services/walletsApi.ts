import { apiClient } from './apiClient';
import { Wallet, WalletType, Currency } from '../types';

export const walletsApi = {
  findAll: () => apiClient.get<Wallet[]>('/wallets').then((r) => r.data),

  create: (data: { name: string; type: WalletType; currency?: Currency; balance?: number; color?: string; icon?: string }) =>
    apiClient.post<Wallet>('/wallets', data).then((r) => r.data),

  update: (id: string, data: Partial<{ name: string; type: WalletType; color: string; icon: string }>) =>
    apiClient.patch<Wallet>(`/wallets/${id}`, data).then((r) => r.data),

  remove: (id: string) => apiClient.delete(`/wallets/${id}`).then((r) => r.data),

  transfer: (data: { fromWalletId: string; toWalletId: string; amount: number; description?: string }) =>
    apiClient.post('/wallets/transfer', data).then((r) => r.data),
};
