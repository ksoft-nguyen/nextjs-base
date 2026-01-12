'use client';

import { useRouter } from 'next/navigation';
import { Notification, NotificationType } from '@/app/types/notification';
import useNotificationService from '@/app/hooks/useNotificationService';
import { X } from '@phosphor-icons/react';

interface NotificationToastProps {
  notification: Notification;
  onClose: () => void;
}

export default function NotificationToast({ notification, onClose }: NotificationToastProps) {
  const router = useRouter();
  const { useMarkAsRead } = useNotificationService();
  const markAsRead = useMarkAsRead();

  const handleClick = () => {
    markAsRead.mutate(notification.id);

    if (notification.link) {
      router.push(notification.link);
    }

    onClose();
  };
  const getBgColor = () => {
    switch (notification.type) {
      case NotificationType.ORDER:
        return 'border-[var(--sematicErrorColor500)]';
      default:
        return 'border-blue-500';
    }
  };
  return (
    <div
      className={`bg-white rounded-lg shadow-lg p-4 cursor-pointer transition-all duration-300 border-l-4 ${getBgColor()} hover:shadow-xl`}
      onClick={handleClick}
    >
      <div className='flex justify-between items-start'>
        <h3 className='font-semibold text-gray-800'>{notification.title}</h3>
        <button
          className='text-gray-400 hover:text-gray-600 ml-2 text-lg leading-none'
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          <X size={16} />
        </button>
      </div>
      <p className='text-sm text-gray-600 mt-1'>{notification.content}</p>
      <span className='text-xs text-gray-400 mt-2 block'>{new Date(notification.createdAt).toLocaleTimeString()}</span>
    </div>
  );
}
