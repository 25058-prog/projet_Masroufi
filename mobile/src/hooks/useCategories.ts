import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from '../services/categoriesApi';
import { CategoryType } from '../types';

export function useCategories(type?: CategoryType) {
  return useQuery({ queryKey: ['categories', type], queryFn: () => categoriesApi.findAll(type) });
}
