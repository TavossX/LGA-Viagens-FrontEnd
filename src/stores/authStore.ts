import { create } from 'zustand';
import { getCurrentStaff, loginStaff } from '../api/auth';
import { STAFF_TOKEN_KEY } from '../api/client';
import type { AuthenticatedUser } from '../api/types';
import { getApiErrorMessage } from '../utils/apiError';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  token: string | null;
  user: AuthenticatedUser | null;
  status: AuthStatus;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  loadSession: () => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const storedToken = localStorage.getItem(STAFF_TOKEN_KEY);

export const useAuthStore = create<AuthState>((set) => ({
  token: storedToken,
  user: null,
  status: storedToken ? 'idle' : 'unauthenticated',
  error: null,

  login: async (email, password) => {
    set({ status: 'loading', error: null });

    try {
      const response = await loginStaff(email, password);
      localStorage.setItem(STAFF_TOKEN_KEY, response.accessToken);

      set({
        token: response.accessToken,
        user: {
          id: response.subjectId,
          name: response.name,
          email: response.email,
          role: response.role,
          tokenType: 'staff',
          customerId: null,
        },
        status: 'authenticated',
        error: null,
      });
    } catch (error) {
      set({
        status: 'unauthenticated',
        error: getApiErrorMessage(error),
      });

      throw error;
    }
  },

  loadSession: async () => {
    const token = localStorage.getItem(STAFF_TOKEN_KEY);

    if (!token) {
      set({ token: null, user: null, status: 'unauthenticated' });
      return;
    }

    set({ token, status: 'loading', error: null });

    try {
      const user = await getCurrentStaff();
      set({ user, status: 'authenticated' });
    } catch (error) {
      localStorage.removeItem(STAFF_TOKEN_KEY);
      set({
        token: null,
        user: null,
        status: 'unauthenticated',
        error: getApiErrorMessage(error),
      });
    }
  },

  logout: () => {
    localStorage.removeItem(STAFF_TOKEN_KEY);
    set({ token: null, user: null, status: 'unauthenticated', error: null });
  },

  clearError: () => set({ error: null }),
}));
