import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getBlogs, getBlogById, createBlog, updateBlog, deleteBlog } from '@/app/libs/api/blogApi';
import { QueryParams } from '@/app/types';
import { Blog } from '@/app/types/blog';

export const useBlogService = () => {
  const queryClient = useQueryClient();

  // Get all blogs with optional filtering
  const useGetBlogs = (params?: QueryParams, enabled: boolean = true) => {
    return useQuery({
      queryKey: ['blogs', params],
      queryFn: () => getBlogs(params),
      staleTime: 5 * 60 * 1000,
      enabled,
    });
  };

  // Get blog by ID
  const useGetBlogById = (id?: string, params?: QueryParams) => {
    return useQuery({
      queryKey: ['blog', id, params],
      queryFn: () => getBlogById(id as string, params),
      enabled: !!id,
      staleTime: 10 * 60 * 1000,
    });
  };

  // Create blog
  const useCreateBlog = () => {
    return useMutation({
      mutationFn: (data: Omit<Blog, 'code' | 'id' | 'createdAt' | 'updatedAt'>) => createBlog(data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['blogs'] });
      },
    });
  };

  // Update blog
  const useUpdateBlog = () => {
    return useMutation({
      mutationFn: ({ id, data }: { id: string; data: Partial<Omit<Blog, 'id' | 'createdAt' | 'updatedAt'>> }) =>
        updateBlog(id, data),
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({ queryKey: ['blog', variables.id] });
        queryClient.invalidateQueries({ queryKey: ['blogs'] });
      },
    });
  };

  // Delete blog
  const useDeleteBlog = () => {
    return useMutation({
      mutationFn: (id: string) => deleteBlog(id),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['blogs'] });
      },
    });
  };

  return {
    useGetBlogs,
    useGetBlogById,
    useCreateBlog,
    useUpdateBlog,
    useDeleteBlog,
  };
};

export default useBlogService;
