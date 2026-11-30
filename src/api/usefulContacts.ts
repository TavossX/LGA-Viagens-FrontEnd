import { api } from './client';
import type {
  UsefulContactDto,
  UsefulContactCreateDto,
  UsefulContactUpdateDto,
} from './types';

export async function getUsefulContactsByReservation(
  reservationId: string,
): Promise<UsefulContactDto[]> {
  const { data } = await api.get<UsefulContactDto[]>(`/useful-contacts/reservation/${reservationId}`);
  return data;
}

export async function getUsefulContactById(id: string): Promise<UsefulContactDto> {
  const { data } = await api.get<UsefulContactDto>(`/useful-contacts/${id}`);
  return data;
}

export async function createUsefulContact(dto: UsefulContactCreateDto): Promise<string> {
  const { data } = await api.post<string>('/useful-contacts', dto);
  return data;
}

export async function updateUsefulContact(
  id: string,
  dto: UsefulContactUpdateDto,
): Promise<void> {
  await api.put(`/useful-contacts/${id}`, dto);
}

export async function deleteUsefulContact(id: string): Promise<void> {
  await api.delete(`/useful-contacts/${id}`);
}