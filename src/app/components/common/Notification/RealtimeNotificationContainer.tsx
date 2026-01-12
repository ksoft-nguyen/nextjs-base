// Cập nhật RealtimeNotificationContainer.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRealtimeNotifications } from '@/app/hooks/useRealtimeNotifications';
import NotificationToast from './NotificationToast';
import MotionWrapper from '../Animation/MotionWrapper ';
import { Notification } from '@/app/types/notification';
interface RealtimeNotificationContainerProps {
  maxNotifications?: number;
  autoHideDuration?: number;
}

export default function RealtimeNotificationContainer({
  maxNotifications = 8,
  autoHideDuration = 5000,
}: RealtimeNotificationContainerProps) {
  const { realtimeNotifications, clearNotification } = useRealtimeNotifications();
  const [displayedNotifications, setDisplayedNotifications] = useState(new Set());
  const [visibleNotifications, setVisibleNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (realtimeNotifications.length > 0) {
      const newNotifications = realtimeNotifications.filter(
        (notification) => !displayedNotifications.has(notification.id)
      );

      if (newNotifications.length > 0) {
        setVisibleNotifications((prev) => [...newNotifications, ...prev].slice(0, maxNotifications));

        setDisplayedNotifications((prev) => {
          const newSet = new Set(prev);
          newNotifications.forEach((n) => newSet.add(n.id));
          return newSet;
        });

        newNotifications.forEach((notification) => {
          setTimeout(() => {
            handleClose(notification.id);
          }, autoHideDuration);
        });
      }
    }
  }, [realtimeNotifications, displayedNotifications, maxNotifications, autoHideDuration]);

  const handleClose = (notificationId: string) => {
    // Xóa khỏi visibleNotifications trước
    setVisibleNotifications((prev) => prev.filter((n) => n.id !== notificationId));

    // Sau đó clear khỏi realtimeNotifications
    setTimeout(() => {
      clearNotification(notificationId);
    }, 300);
  };

  return (
    <div className='fixed top-5 right-5 z-50 flex flex-col gap-2 w-80'>
      {visibleNotifications.map((notification) => (
        <MotionWrapper key={notification.id} animationKey={notification.id}>
          <NotificationToast notification={notification} onClose={() => handleClose(notification.id)} />
        </MotionWrapper>
      ))}
    </div>
  );
}
