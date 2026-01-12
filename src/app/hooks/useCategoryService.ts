import { useQuery } from '@tanstack/react-query';
import { getCategories } from '../libs/api/categoryApi';
import { QueryParams } from '../types';

export const useCategorrtService = () => {

const useGetCategories = (
  params?: QueryParams,
  options?: {
    enabled?: boolean;
    useCache?: boolean;
  }
) => {
  const { enabled = true, useCache = true } = options || {};

  return useQuery({
    queryKey: ['categories', params],
    queryFn: () => getCategories(params),
    staleTime: useCache ? 10 * 60 * 1000 : 0,
    enabled,
  });
};


  return {
    useGetCategories
  };
};
