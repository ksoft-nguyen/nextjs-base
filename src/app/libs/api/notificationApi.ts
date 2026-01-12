import { QueryParams } from '@/app/types';
import { apiClient } from './client';
import { Notification, NotificationStatus } from '@/app/types/notification';
import { processQueryParams } from '@/app/utils/processQueryParams';

// API endpoint
const ENDPOINT = '/notification';

// Response interfaces
export interface NotificationResponse {
  rows: Notification[];
  count: number;
  success: boolean;
}

export interface SingleNotificationResponse {
  data: Notification;
  success: boolean;
}

export interface MarkReadResponse {
  updated: number;
  success: boolean;
}

/**
 * Lấy danh sách thông báo với phân trang và lọc
 */
export const getNotifications = async (
  params: QueryParams = {}
): Promise<NotificationResponse> => {
  const queryParams = processQueryParams(params);
  return apiClient.get<NotificationResponse>(`${ENDPOINT}?${queryParams.toString()}`);
};

/**
 * Lấy thông báo theo ID
 */
export const getNotificationById = async (id: string): Promise<SingleNotificationResponse> => {
  return apiClient.get<SingleNotificationResponse>(`${ENDPOINT}/${id}`);
};

/**
 * Tạo thông báo mới
 */
export const createNotification = async (
  data: Omit<Notification, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
): Promise<SingleNotificationResponse> => {
  return apiClient.post<SingleNotificationResponse>(ENDPOINT, data);
};

/**
 * Cập nhật thông báo
 */
export const updateNotification = async (
  id: string,
  data: Partial<Omit<Notification, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>>
): Promise<SingleNotificationResponse> => {
  return apiClient.put<SingleNotificationResponse>(`${ENDPOINT}/${id}`, data);
};

/**
 * Xóa thông báo
 */
export const deleteNotification = async (
  id: string
): Promise<{ deleted: number; success: boolean }> => {
  return apiClient.delete<{ deleted: number; success: boolean }>(`${ENDPOINT}/${id}`);
};

/**
 * Đánh dấu một thông báo đã đọc
 */
export const markNotificationAsRead = async (
  id: string
): Promise<SingleNotificationResponse> => {
  return apiClient.patch<SingleNotificationResponse>(`${ENDPOINT}/${id}`);
};

/**
 * Đánh dấu tất cả thông báo đã đọc
 */
export const markAllNotificationsAsRead = async (): Promise<MarkReadResponse> => {
  return apiClient.patch<MarkReadResponse>(ENDPOINT);
};

/**
 * Lấy số lượng thông báo chưa đọc
 */
// export const getUnreadNotificationsCount = async (): Promise<{ count: number; success: boolean }> => {
//   return apiClient.get<{ count: number; success: boolean }>(`${ENDPOINT}/unread-count`);
// };

/**
 * Lấy danh sách thông báo chưa đọc
 */
export const getUnreadNotifications = async (params: QueryParams = {}): Promise<NotificationResponse> => {
  const queryParams = processQueryParams({
    ...params,
    status: NotificationStatus.UNREAD,
    orderBy: 'createdAt:DESC'
  });
  return apiClient.get<NotificationResponse>(`${ENDPOINT}?${queryParams.toString()}`);
};