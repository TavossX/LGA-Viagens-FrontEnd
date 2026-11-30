import axios from 'axios';
import type { ProblemDetails } from '../api/types';

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ProblemDetails>(error)) {
    const data = error.response?.data;

    if (data?.errors) {
      const firstError = Object.values(data.errors).flat()[0];

      if (firstError) {
        return firstError;
      }
    }

    if (data?.detail) {
      return data.detail;
    }

    if (data?.title) {
      return data.title;
    }

    if (error.code === 'ERR_NETWORK') {
      return 'Não foi possível conectar à API. Verifique se o back-end está em execução.';
    }
  }

  return 'Ocorreu um erro inesperado. Tente novamente.';
}
