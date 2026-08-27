import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { debtsApi } from '../services/debtsApi';
import { DebtDirection } from '../types';

export function useDebts(direction?: DebtDirection) {
  return useQuery({ queryKey: ['debts', direction], queryFn: () => debtsApi.findAll(direction) });
}

export function useCreateDebt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: debtsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['debts'] }),
  });
}

export function useRecordDebtPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => debtsApi.recordPayment(id, amount),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['debts'] }),
  });
}

export function useDeleteDebt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: debtsApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['debts'] }),
  });
}
