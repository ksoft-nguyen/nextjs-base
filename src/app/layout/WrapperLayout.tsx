'use client';

import { usePathname } from 'next/navigation';
import MainLayout from './MainLayout';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../libs/queryClient';
import { RealtimeNotificationContainer } from '../components';
import { NotificationProvider } from '@/app/context/NotificationContext';

export default function WrapperLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Nếu là trang login, không bọc layout
  if (
    pathname === '/login' ||
    pathname === '/shop' ||
    pathname.startsWith('/shop/products/') ||
    pathname === '/shop/list-bill'
  ) {
    return (
      <>
        <QueryClientProvider client={queryClient}>
          <NotificationProvider>
            {children} <RealtimeNotificationContainer />
          </NotificationProvider>
        </QueryClientProvider>
      </>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <NotificationProvider>
        <MainLayout>
          {children} <RealtimeNotificationContainer />
        </MainLayout>
      </NotificationProvider>
    </QueryClientProvider>
  );
}
