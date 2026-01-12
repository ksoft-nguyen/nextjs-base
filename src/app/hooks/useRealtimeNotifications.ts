'use client';

import { useEffect, useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSSEClient, SSEMessage, SSENotificationMessage } from '@/app/utils/sse';
import { Notification } from '@/app/types/notification';
import { useSession } from 'next-auth/react';
// import useNotificationService from './useNotificationService';

export function useRealtimeNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [connected, setConnected] = useState(false);
  const queryClient = useQueryClient();
  const { status } = useSession();
  // const { useGetUnreadCount } = useNotificationService();
  // const { data: unreadCount } = useGetUnreadCount();

  // Xử lý khi nhận được thông báo mới
  const handleNewNotifications = useCallback((data: SSEMessage) => {
    if (data.type === 'notification') {
      // Type guard
      const notificationData = data as SSENotificationMessage;

      // Cập nhật state với thông báo mới
      const typedData = notificationData.data as unknown as Notification[];
      setNotifications(prev => [...typedData, ...prev]);

      // Invalidate query cache để UI cập nhật
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
    }
  }, [queryClient]);

  // Xử lý khi kết nối thành công
  const handleConnected = useCallback((data: SSEMessage) => {
    if (data.type === 'connected') {
      // Type guard
      // const connectedData = data as SSEConnectedMessage;
      setConnected(true);
      // console.log('Connected to notification service with ID:', connectedData.clientId);
    }
  }, []);
  // Kết nối SSE khi component mount
  useEffect(() => {
    if (status !== 'authenticated') return;
    const sseClient = getSSEClient();
    if (sseClient) {
      // Kết nối tới server
      sseClient.connect();

      // Đăng ký lắng nghe sự kiện
      const removeNotificationListener = sseClient.on('notification', handleNewNotifications);
      const removeConnectedListener = sseClient.on('connected', handleConnected);

      // Cleanup khi unmount
      return () => {
        removeNotificationListener();
        removeConnectedListener();
      };
    }
  }, [handleNewNotifications, handleConnected]);

  // Xóa notification khỏi state khi đã xử lý
  const clearNotification = useCallback((notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  }, []);

  return {
    realtimeNotifications: notifications,
    clearNotification,
    connected,
    // unreadCount: unreadCount?.count || 0,
  };
}