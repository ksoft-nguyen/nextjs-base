'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import useNotificationService from '@/app/hooks/useNotificationService';
import { useRealtimeNotifications } from '@/app/hooks/useRealtimeNotifications';
import { Notification, NotificationStatus } from '@/app/types/notification';
import { useSession } from 'next-auth/react';
interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { useGetNotifications } = useNotificationService();
  const { realtimeNotifications } = useRealtimeNotifications();
  const { status } = useSession();
  // Query để lấy danh sách thông báo từ API
  const {
    data: notificationsData,
    isLoading,
    isError,
    refetch,
  } = useGetNotifications(
    {
      limit: 10,
      orderBy: 'createdAt,desc',
    },
    status === 'authenticated'
  );

  // Cập nhật notifications khi có dữ liệu từ API
  useEffect(() => {
    if (notificationsData?.rows) {
      setNotifications(
        notificationsData.rows.map((n) => ({
          ...n,
          createdAt: new Date(n.createdAt),
        }))
      );
    }
  }, [notificationsData]);

  // Cập nhật notifications khi có thông báo mới realtime
  useEffect(() => {
    if (realtimeNotifications.length > 0) {
      setNotifications((prev) => {
        const currentIds = new Set(prev.map((n) => n.id));
        const newNotifications = realtimeNotifications
          .filter((n) => !currentIds.has(n.id))
          .map((n) => ({
            ...n,
            createdAt: new Date(n.createdAt),
          }));

        if (newNotifications.length > 0) {
          return [...newNotifications, ...prev];
        }

        return prev;
      });
    }
  }, [realtimeNotifications]);

  const unreadCount = notifications.filter((n) => n.status === NotificationStatus.UNREAD).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        isLoading,
        isError,
        refetch,
        setNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};
