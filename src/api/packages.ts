import { api } from './client';
import type {
  PackageStatus,
  PagedResult,
  TravelPackageCreateDto,
  TravelPackageDetails,
  TravelPackageFilters,
  TravelPackageSummary,
  DuplicateTravelPackageRequest,
} from './types';

export async function getTravelPackages(
  filters: TravelPackageFilters,
  signal?: AbortSignal,
): Promise<PagedResult<TravelPackageSummary>> {
  const { data } = await api.get<PagedResult<TravelPackageSummary>>('/travel-packages/admin', {
    params: {
      search: filters.search?.trim() || undefined,
      destination: filters.destination?.trim() || undefined,
      status: filters.status || undefined,
      page: filters.page,
      pageSize: filters.pageSize,
    },
    signal,
  });

  return data;
}

export async function getTravelPackageById(id: string): Promise<TravelPackageDetails> {
  const { data } = await api.get<TravelPackageDetails>(`/travel-packages/admin/${id}`);
  return data;
}

export async function createTravelPackage(dto: TravelPackageCreateDto): Promise<string> {
  const { data } = await api.post<string>('/travel-packages', dto);
  return data;
}

export async function updateTravelPackage(
  id: string,
  dto: TravelPackageCreateDto,
): Promise<void> {
  await api.put(`/travel-packages/${id}`, dto);
}

export async function changeTravelPackageStatus(
  id: string,
  status: PackageStatus,
): Promise<void> {
  await api.patch(`/travel-packages/${id}/status`, { status });
}

export async function deleteTravelPackage(id: string): Promise<void> {
  await api.delete(`/travel-packages/${id}`);
}

export async function duplicateTravelPackage(
  id: string,
  request: DuplicateTravelPackageRequest,
): Promise<string> {
  const { data } = await api.post<string>(`/travel-packages/${id}/duplicate`, request);
  return data;
}
