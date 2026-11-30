import { api } from './client';
import type { AuthenticatedUser, LoginResponse } from './types';

export async function loginStaff(email: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/staff/login', { email, password });
  return data;
}

export async function getCurrentStaff(): Promise<AuthenticatedUser> {
  const { data } = await api.get<AuthenticatedUser>('/auth/staff/me');
  return data;
}
