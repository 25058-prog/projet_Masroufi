import { apiClient } from './apiClient';
import { CurrentUser } from '../store/useAuthStore';

export const usersApi = {
  me: () => apiClient.get<CurrentUser>('/users/me').then((r) => r.data),
  update: (data: Partial<Pick<CurrentUser, 'firstName' | 'lastName' | 'language' | 'currency' | 'theme' | 'isPrivateMode'>>) =>
    apiClient.patch<CurrentUser>('/users/me', data).then((r) => r.data),
  remove: () => apiClient.delete('/users/me').then((r) => r.data),
};
