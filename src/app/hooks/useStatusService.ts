import { useQuery } from '@tanstack/react-query';
import { getStatuses } from '../libs/api/statusApi';
import { QueryParams } from '../types';
import { OrderStatusEnum } from '../types/status';

export const useStatusService = () => {
  // Get list of statuses
  const useGetStatuses = (params?: QueryParams) => {
    return useQuery({
      queryKey: ['statuses', params],
      queryFn: () => getStatuses(params),
      staleTime: 60 * 60 * 1000, // 1 hour - statuses don't change often
    });
  };

  // Helper function to get all status codes and IDs mapping
  const useStatusMapping = () => {
    const { data: statuses, isLoading } = useGetStatuses();

    const getStatusIdByCode = (code: OrderStatusEnum): string | null => {
      return statuses?.rows.find(status => status.code === code)?.id || null;
    };

    const getStatusCodeById = (id: string): string | null => {
      return statuses?.rows.find(status => status.id === id)?.code || null;
    };

    const getAllStatuses = () => statuses?.rows || [];

    return {
      getStatusIdByCode,
      getStatusCodeById,
      getAllStatuses,
      isLoading,
    };
  };

  return {
    useGetStatuses,
    useStatusMapping,
  };
};
