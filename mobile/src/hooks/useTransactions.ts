import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { transactionsApi, TransactionQuery } from '../services/transactionsApi';

export function useTransactions(query: TransactionQuery = {}) {
  return useQuery({
    queryKey: ['transactions', query],
    queryFn: () => transactionsApi.findAll(query),
  });
}

function invalidateRelated(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ['transactions'] });
  queryClient.invalidateQueries({ queryKey: ['wallets'] });
  queryClient.invalidateQueries({ queryKey: ['statistics'] });
  queryClient.invalidateQueries({ queryKey: ['budgets'] });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: () => invalidateRelated(queryClient),
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof transactionsApi.update>[1] }) =>
      transactionsApi.update(id, data),
    onSuccess: () => invalidateRelated(queryClient),
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: transactionsApi.remove,
    onSuccess: () => invalidateRelated(queryClient),
  });
}
