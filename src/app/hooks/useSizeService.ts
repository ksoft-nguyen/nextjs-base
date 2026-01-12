import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSizes,
  getSizeById,
  createSize,
  updateSize,
  updateSizeStatus,
  deleteSize
} from '../libs/api/sizeApi';
import { QueryParams } from '@/app/types';
import { Size } from '@/app/types/size';

export const useSizeService = () => {
  const queryClient = useQueryClient();

  // Lấy danh sách sizes với optional filtering
  const useGetSizes = (params?: QueryParams) => {
    return useQuery({
      queryKey: ['sizes', params],
      queryFn: () => getSizes(params),
      staleTime: 5 * 60 * 1000, // 5 phút
    });
  };

  // Lấy size theo ID
  const useGetSizeById = (id?: string) => {
    return useQuery({
      queryKey: ['size', id],
      queryFn: () => getSizeById(id as string),
      enabled: !!id, // Chỉ chạy khi có ID
      staleTime: 10 * 60 * 1000,
    });
  };

  // Tạo size mới
  const useCreateSize = () => {
    return useMutation({
      mutationFn: (data: Omit<Size, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) =>
        createSize(data),
      onSuccess: () => {
        // Làm mới cache khi tạo mới thành công
        queryClient.invalidateQueries({ queryKey: ['sizes'] });
      },
    });
  };

  // Cập nhật size
  const useUpdateSize = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: Partial<Omit<Size, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>>;
      }) => updateSize(id, data),
      onSuccess: (_, variables) => {
        // Làm mới cache cho cả chi tiết và danh sách
        queryClient.invalidateQueries({ queryKey: ['size', variables.id] });
        queryClient.invalidateQueries({ queryKey: ['sizes'] });
      },
    });
  };

  // Cập nhật trạng thái kích hoạt
  const useUpdateSizeStatus = () => {
    return useMutation({
      mutationFn: ({
        id,
        isActive,
      }: {
        id: string;
        isActive: boolean;
      }) => updateSizeStatus(id, isActive),
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({ queryKey: ['size', variables.id] });
        queryClient.invalidateQueries({ queryKey: ['sizes'] });
      },
    });
  };

  // Xóa size
  const useDeleteSize = () => {
    return useMutation({
      mutationFn: (id: string) => deleteSize(id),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['sizes'] });
      },
    });
  };

  return {
    useGetSizes,
    useGetSizeById,
    useCreateSize,
    useUpdateSize,
    useUpdateSizeStatus,
    useDeleteSize,
  };
};