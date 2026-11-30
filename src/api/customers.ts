import { api } from './client';
import type {
  CustomerFilters,
  CustomerSummary,
  PagedResult,
  CustomerCreateDto,
  CustomerUpdateDto,
} from './types';

export async function getCustomers(
  filters: CustomerFilters,
  signal?: AbortSignal,
): Promise<PagedResult<CustomerSummary>> {
  const { data } = await api.get<PagedResult<CustomerSummary>>('/customers', {
    params: {
      search: filters.search?.trim() || undefined,
      page: filters.page,
      pageSize: filters.pageSize,
    },
    signal,
  });

  return data;
}

export async function createCustomer(dto: CustomerCreateDto): Promise<string> {
  const { data } = await api.post<string>('/customers', dto);
  return data;
}

export async function updateCustomer(
  id: string,
  dto: CustomerUpdateDto,
): Promise<void> {
  await api.put(`/customers/${id}`, dto);
}

export async function activateCustomer(id: string): Promise<void> {
  await api.post(`/customers/${id}/activate`);
}

export async function deactivateCustomer(id: string): Promise<void> {
  await api.post(`/customers/${id}/deactivate`);
}

export async function deleteCustomer(id: string): Promise<void> {
  await api.delete(`/customers/${id}`);
}
