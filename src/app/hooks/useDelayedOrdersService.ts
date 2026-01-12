'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useOrderService } from './useOrderService';
import { useStatusService } from './useStatusService';
import { OrderWithRelations } from '../types/order';
import { OrderStatusEnum } from '../types/status';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface UseDelayedOrdersServiceProps {
  limit?: number;
}

export const useDelayedOrdersService = ({ limit = 10 }: UseDelayedOrdersServiceProps = {}) => {// Debugging line to check session data
  const { useLateGetOrders, useUpdateOrder } = useOrderService();
  const { useStatusMapping } = useStatusService();
  const { getStatusIdByCode, getAllStatuses, isLoading: isStatusLoading } = useStatusMapping();
  const [page, setPage] = useState<number>(1);
  const [accumulatedOrders, setAccumulatedOrders] = useState<OrderWithRelations[]>([]);
  const maxPage = useRef<number | null>(null);
  const isLoadingMore = useRef<boolean>(false);
  const router = useRouter();

  // Memoize query params để tránh re-renders không cần thiết
  const queryParams = useMemo(() => ({
    page,
    limit: limit,
    orderBy: 'updatedAt,desc',
    include: ['Status', 'Customer', 'OrderItems'],
  }), [page, limit]);

  const { data, isLoading, refetch, isFetching } = useLateGetOrders(queryParams);
  const updateOrderMutation = useUpdateOrder();

  const currentRequestRef = useRef<number>(0);

  useEffect(() => {
    if (!data) return;

    const requestId = ++currentRequestRef.current;

    setTimeout(() => {
      if (requestId !== currentRequestRef.current) return;

      if (data?.rows && data.rows.length > 0) {
        const totalCount = data.count || 0;
        maxPage.current = Math.ceil(totalCount / limit);

        setAccumulatedOrders(prev => {
          if (page === 1) {
            return data.rows;
          } else {
            const newOrders = data.rows.filter(
              newOrder => !prev.some(order => order.id === newOrder.id)
            );
            return [...prev, ...newOrders];
          }
        });
      } else if (data?.rows && data.rows.length === 0 && page === 1) {
        setAccumulatedOrders([]);
      }

      isLoadingMore.current = false;
    }, 0);
  }, [data, page, limit]);

  const hasMore = useMemo(() =>
    maxPage.current !== null
      ? page < maxPage.current
      : page * limit < (data?.count || 0)
    , [page, data?.count, limit]);

  const loadMore = useCallback(() => {
    if (isLoading || isLoadingMore.current || !hasMore ||
      (maxPage.current !== null && page >= maxPage.current)) {
      return;
    }

    isLoadingMore.current = true;

    requestAnimationFrame(() => {
      setPage(prevPage => prevPage + 1);
    });
  }, [isLoading, hasMore, page]);

  const handleDetail = useCallback((orderId: string) => {
    router.push(`/order/${orderId}`);
  }, [router]);

  const handleRemind = useCallback((orderId: string) => {
    console.log('Send reminder for delayed order:', orderId);
    toast.success('Đã gửi nhắc nhở cho khách hàng');
  }, []);

  const handleReturnConfirm = useCallback((orderId: string) => {
    router.push(`/management/list-order/return?orderId=${orderId}`);
  }, [router]);

  const handleReceiveAndPay = useCallback(async (orderId: string) => {
    try {
      const dangThueStatusId = getStatusIdByCode(OrderStatusEnum.RENTING);

      if (!dangThueStatusId) {
        toast.error('Không tìm thấy trạng thái "Đang thuê"');
        return;
      }

      await updateOrderMutation.mutateAsync({
        id: orderId,
        data: { statusId: dangThueStatusId }
      });

      toast.success('Đã cập nhật trạng thái thành "Đang thuê"');

      const statusObject = getAllStatuses().find(s => s.id === dangThueStatusId);

      setAccumulatedOrders(prev =>
        prev.map(order =>
          order.id === orderId
            ? {
              ...order,
              Status: statusObject || {
                id: dangThueStatusId,
                code: OrderStatusEnum.RENTING,
                name: 'Đang thuê',
                createdAt: new Date(),
                updatedAt: new Date(),
                deletedAt: null
              }
            } as OrderWithRelations
            : order
        )
      );
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Có lỗi xảy ra khi cập nhật trạng thái');
    }
  }, [updateOrderMutation, getStatusIdByCode, getAllStatuses]);



  const resetAndRefetch = useCallback(() => {
    setPage(1);
    maxPage.current = null;
    setAccumulatedOrders([]);
    refetch();
  }, [refetch]);

  return useMemo(() => ({
    delayedOrders: accumulatedOrders,
    totalDelayedCount: data?.count || 0,
    isLoading: isLoading || isStatusLoading,
    hasMore,
    isFetching,
    isUpdating: updateOrderMutation.isPending,
    loadMore,
    handleDetail,
    handleRemind,
    handleReturnConfirm,
    handleReceiveAndPay,
    refetch: resetAndRefetch,
  }), [
    accumulatedOrders,
    data?.count,
    isLoading,
    isStatusLoading,
    hasMore,
    isFetching,
    updateOrderMutation.isPending,
    loadMore,
    handleDetail,
    handleRemind,
    handleReturnConfirm,
    handleReceiveAndPay,
    resetAndRefetch
  ]);
};