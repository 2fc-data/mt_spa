import { api } from './api';
import * as z from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1, { message: 'O campo Username ou email é obrigatório' }),
  password: z.string().min(1, { message: 'O campo Senha é obrigatório' }).min(6, { message: 'A senha deve ter pelo menos 6 caracteres' }),
});

export type LoginCredentials = z.infer<typeof loginSchema>;

export interface LoginResponse {
  user: any;
}

export const registerSchema = z.object({
  name: z.string().min(1, { message: 'O campo Nome é obrigatório' }),
  email: z.string().email({ message: 'E-mail inválido' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres' }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
});

export type RegisterData = z.infer<typeof registerSchema>;

export const authService = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>('/auth/login', credentials);
    return data;
  },

  register: async (data: RegisterData) => {
    const { confirmPassword, ...payload } = data;
    const response = await api.post('/auth/register', payload);
    return response.data;
  },

  confirmEmail: async (token: string) => {
    const response = await api.post('/auth/confirm-email', { token });
    return response.data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch(e) {
      console.error('Logout request failed:', e);
    }
    sessionStorage.removeItem('user');
    window.dispatchEvent(new Event('app:logout'));
  },

  isAuthenticated: (): boolean => {
    return !!sessionStorage.getItem('user');
  },

  forgotPassword: async (email: string) => {
    return api.post('/auth/forgot-password', { email });
  },

  resetPassword: async (resetData: { token: string; password: string }) => {
    return api.post('/auth/reset-password', resetData);
  }
};
