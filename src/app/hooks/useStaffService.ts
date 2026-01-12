import { useQuery } from '@tanstack/react-query';
import { getStaffs, Response } from '../libs/api/staffApi';
import { QueryParams } from '@/app/types';
import { UseQueryOptions } from '@tanstack/react-query';



export const useStaffService = () => {

  const useGetStaffs = (
    params?: QueryParams,
    options?: Omit<UseQueryOptions<Response, Error, Response, (string | QueryParams | undefined)[]>, 'queryKey' | 'queryFn'>
  ) => {
    return useQuery({
      queryKey: ['staffs', params],
      queryFn: () => getStaffs(params),
      staleTime: 5 * 60 * 1000, // 5 minutes
      ...options, // Spread the additional options
    });
  };

  return {
    useGetStaffs
  };
};