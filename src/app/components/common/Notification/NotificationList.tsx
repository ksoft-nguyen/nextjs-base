'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Bell, Warning, Info } from '@phosphor-icons/react';
import { Notification, NotificationType, NotificationStatus } from '@/app/types/notification';
import useNotificationService from '@/app/hooks/useNotificationService';
import { useNotificationContext } from '@/app/context/NotificationContext';
interface NotificationListProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationItem: React.FC<{
  notification: Notification;
  onClick: (notification: Notification) => void;
}> = ({ notification, onClick }) => {
  const getIcon = () => {
    switch (notification.type) {
      case NotificationType.ORDER:
        return <Warning weight='fill' size={20} className='text-[var(--sematicErrorColor)]' />;
      default:
        return <Info size={20} className='text-gray-500' />;
    }
  };

  const getBgColor = () => {
    switch (notification.type) {
      case NotificationType.ORDER:
        return 'bg-[var(--sematicErrorColor100)]';
      default:
        return 'bg-gray-200';
    }
  };

  // Format
  const getFormattedTime = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.round((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Bây giờ';
    if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;

    return formatDistanceToNow(date, { addSuffix: true, locale: vi });
  };

  return (
    <div
      className={`p-4 border-b border-black/10 flex items-start gap-4 cursor-pointer transition-colors ${
        notification.status === NotificationStatus.UNREAD ? 'bg-gray-50' : 'bg-white opacity-60'
      }`}
      onClick={() => onClick(notification)}
    >
      <div
        className={`w-12 h-12 p-3 rounded-full flex items-center justify-center ${getBgColor()} ${
          notification.status === NotificationStatus.READ ? 'opacity-30' : ''
        }`}
      >
        {getIcon()}
      </div>

      <div className='flex-1 flex flex-col gap-1'>
        <h4 className='text-black text-base font-bold leading-snug'>{notification.title}</h4>
        <p className='text-black/80 text-sm leading-tight'>{notification.content}</p>
        <span className='text-black/60 text-xs'>
          {notification.createdAt && getFormattedTime(notification.createdAt)}
        </span>
      </div>
    </div>
  );
};

const NotificationList: React.FC<NotificationListProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const notificationRef = useRef<HTMLDivElement>(null);

  const { notifications, unreadCount, setNotifications, isLoading, isError, refetch } = useNotificationContext();

  const { useMarkAsRead, useMarkAllAsRead } = useNotificationService();

  const markAsRead = useMarkAsRead();
  const markAllAsReadMutation = useMarkAllAsRead();

  useEffect(() => {
    if (isOpen) {
      // Xử lý click outside
      const handleClickOutside = (event: MouseEvent) => {
        if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
          onClose();
        }
      };

      setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 100);

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOpen, onClose]);

  const handleNotificationClick = (notification: Notification) => {
    // Đánh dấu đã đọc trong database
    if (notification.status === NotificationStatus.UNREAD) {
      markAsRead.mutate(notification.id);
    }

    // Cập nhật UI trước
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? { ...n, status: NotificationStatus.READ } : n))
    );

    if (notification.link) {
      router.push(notification.link);
    }

    onClose();
  };

  const handleMarkAllAsRead = (event: React.MouseEvent) => {
    event.stopPropagation();

    // Gọi API đánh dấu tất cả đã đọc
    markAllAsReadMutation.mutate();

    // Cập nhật UI
    setNotifications((prev) => prev.map((n) => ({ ...n, status: NotificationStatus.READ })));
  };

  if (!isOpen) return null;

  return (
    <div
      ref={notificationRef}
      className='w-[466px] rounded-lg shadow-[1px_1px_10px_rgba(0,0,0,0.15)] bg-white overflow-hidden'
    >
      <div className='p-3 border-b border-gray-200 flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <Bell size={20} className='text-gray-700' />
          <h3 className='text-lg font-bold'>Thông báo</h3>
          {unreadCount > 0 && (
            <span className='bg-red-500 text-white text-xs px-2 py-1 rounded-full'>{unreadCount}</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            className='text-sm text-blue-600 hover:text-blue-800'
            onClick={handleMarkAllAsRead}
            disabled={markAllAsReadMutation.isPending}
          >
            {markAllAsReadMutation.isPending ? 'Đang xử lý...' : 'Đánh dấu tất cả đã đọc'}
          </button>
        )}
      </div>

      {isLoading ? (
        <div className='p-8 flex items-center justify-center'>
          <div className='animate-spin h-6 w-6 border-2 border-blue-500 rounded-full border-t-transparent'></div>
        </div>
      ) : isError ? (
        <div className='p-8 text-center text-red-500'>
          <p>Không thể tải thông báo</p>
          <button onClick={() => refetch()} className='mt-2 text-sm text-blue-600 hover:text-blue-800'>
            Thử lại
          </button>
        </div>
      ) : notifications.length === 0 ? (
        <div className='p-8 text-center text-gray-500'>
          <Bell size={32} className='mx-auto mb-2 opacity-40' />
          <p>Bạn không có thông báo nào</p>
        </div>
      ) : (
        <div className='max-h-[calc(100vh-200px)] overflow-y-auto'>
          {notifications.map((notification) => (
            <NotificationItem key={notification.id} notification={notification} onClick={handleNotificationClick} />
          ))}
        </div>
      )}

      {notifications.length > 0 && (
        <div className='p-3 border-t border-gray-200 text-center'>
          <button className='text-sm text-blue-600 hover:text-blue-800' onClick={() => router.push('/notifications')}>
            Xem tất cả thông báo
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationList;
