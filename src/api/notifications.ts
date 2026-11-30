import { api } from './client';
import type {
  PagedResult,
  NotificationDto,
  NotificationCreateDto,
  NotificationQuery,
  SendPushNotificationRequest,
} from './types';

export async function getNotifications(
  query: NotificationQuery,
  signal?: AbortSignal,
): Promise<PagedResult<NotificationDto>> {
  const { data } = await api.get<PagedResult<NotificationDto>>('/notifications', {
    params: {
      customerId: query.customerId,
      type: query.type,
      status: query.status,
      reservationId: query.reservationId,
      page: query.page,
      pageSize: query.pageSize,
    },
    signal,
  });

  return data;
}

export async function getMyNotifications(
  query: Omit<NotificationQuery, 'customerId'>,
  signal?: AbortSignal,
): Promise<PagedResult<NotificationDto>> {
  const { data } = await api.get<PagedResult<NotificationDto>>('/notifications/customer/me', {
    params: {
      type: query.type,
      status: query.status,
      reservationId: query.reservationId,
      page: query.page,
      pageSize: query.pageSize,
    },
    signal,
  });

  return data;
}

export async function getNotificationById(id: string): Promise<NotificationDto> {
  const { data } = await api.get<NotificationDto>(`/notifications/${id}`);
  return data;
}

export async function createNotification(dto: NotificationCreateDto): Promise<string> {
  const { data } = await api.post<string>('/notifications', dto);
  return data;
}

export async function sendPushNotification(request: SendPushNotificationRequest): Promise<void> {
  await api.post('/notifications/send-push', request);
}

export async function markNotificationAsRead(id: string): Promise<void> {
  await api.post(`/notifications/${id}/read`);
}

export async function markAllNotificationsAsRead(): Promise<number> {
  const { data } = await api.post<number>('/notifications/customer/me/read-all');
  return data;
}