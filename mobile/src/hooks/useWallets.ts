import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { walletsApi } from '../services/walletsApi';

export function useWallets() {
  return useQuery({ queryKey: ['wallets'], queryFn: walletsApi.findAll });
}

export function useCreateWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: walletsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wallets'] }),
  });
}

export function useTransferBetweenWallets() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: walletsApi.transfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallets'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
    },
  });
}

export function useDeleteWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: walletsApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wallets'] }),
  });
}
