import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { savingsApi } from '../services/savingsApi';

export function useSavingsGoals() {
  return useQuery({ queryKey: ['savings-goals'], queryFn: savingsApi.findAll });
}

export function useSavingsGoal(id: string) {
  return useQuery({ queryKey: ['savings-goals', id], queryFn: () => savingsApi.findOne(id), enabled: !!id });
}

export function useCreateSavingsGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: savingsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['savings-goals'] }),
  });
}

export function useContributeSavingsGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount, note }: { id: string; amount: number; note?: string }) =>
      savingsApi.contribute(id, { amount, note }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['savings-goals'] }),
  });
}

export function useDeleteSavingsGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: savingsApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['savings-goals'] }),
  });
}
