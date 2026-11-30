import { api } from './client';
import type {
  PagedResult,
  TourTemplateDto,
  TourTemplateCreateDto,
  TourTemplateUpdateDto,
  TourTemplateQuery,
} from './types';

export async function getTourTemplates(
  query: TourTemplateQuery,
  signal?: AbortSignal,
): Promise<PagedResult<TourTemplateDto>> {
  const { data } = await api.get<PagedResult<TourTemplateDto>>('/tour-templates', {
    params: {
      search: query.search?.trim() || undefined,
      type: query.type,
      isActive: query.isActive,
      page: query.page,
      pageSize: query.pageSize,
    },
    signal,
  });

  return data;
}

export async function getTourTemplateById(id: string): Promise<TourTemplateDto> {
  const { data } = await api.get<TourTemplateDto>(`/tour-templates/${id}`);
  return data;
}

export async function createTourTemplate(dto: TourTemplateCreateDto): Promise<string> {
  const { data } = await api.post<string>('/tour-templates', dto);
  return data;
}

export async function updateTourTemplate(
  id: string,
  dto: TourTemplateUpdateDto,
): Promise<void> {
  await api.put(`/tour-templates/${id}`, dto);
}

export async function deleteTourTemplate(id: string): Promise<void> {
  await api.delete(`/tour-templates/${id}`);
}

export async function activateTourTemplate(id: string): Promise<void> {
  await api.post(`/tour-templates/${id}/activate`);
}

export async function deactivateTourTemplate(id: string): Promise<void> {
  await api.post(`/tour-templates/${id}/deactivate`);
}