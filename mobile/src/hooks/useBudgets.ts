import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { budgetsApi } from '../services/budgetsApi';

export function useBudgets(month?: number, year?: number) {
  return useQuery({
    queryKey: ['budgets', month, year],
    queryFn: () => budgetsApi.findAll(month, year),
  });
}

export function useCreateBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: budgetsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['budgets'] }),
  });
}

export function useDeleteBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: budgetsApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['budgets'] }),
  });
}
