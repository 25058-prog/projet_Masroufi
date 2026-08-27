import { apiClient } from './apiClient';
import { Category, CategoryType } from '../types';

export const categoriesApi = {
  findAll: (type?: CategoryType) =>
    apiClient.get<Category[]>('/categories', { params: { type } }).then((r) => r.data),

  create: (data: { name: string; type: CategoryType; icon?: string; color?: string }) =>
    apiClient.post<Category>('/categories', data).then((r) => r.data),

  remove: (id: string) => apiClient.delete(`/categories/${id}`).then((r) => r.data),
};
