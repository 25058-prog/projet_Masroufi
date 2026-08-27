import { apiClient } from './apiClient';
import { CurrentUser, Language, Currency } from '../store/useAuthStore';

interface AuthResponse {
  user: CurrentUser;
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  register: (data: {
    email: string;
    phone?: string;
    password: string;
    firstName: string;
    lastName: string;
    language?: Language;
    currency?: Currency;
  }) => apiClient.post<AuthResponse>('/auth/register', data).then((r) => r.data),

  login: (data: { identifier: string; password: string }) =>
    apiClient.post<AuthResponse>('/auth/login', data).then((r) => r.data),

  logout: (refreshToken: string) => apiClient.post('/auth/logout', { refreshToken }).then((r) => r.data),
};
