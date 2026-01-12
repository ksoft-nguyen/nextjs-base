import { QueryParams } from '@/app/types';
import { apiClient } from './client';
import { Blog } from '@/app/types/blog';

// API endpoint
const ENDPOINT = '/blogs';

// Response interfaces
export interface BlogResponse {
  rows: Blog[];
  count: number;
  success: boolean;
}

export interface SingleBlogResponse {
  data: Blog;
  success: boolean;
}

/**
 * Lấy danh sách blog với phân trang và lọc
 */
export const getBlogs = async (
  params: QueryParams = {}
): Promise<BlogResponse> => {
  return apiClient.get<BlogResponse>(ENDPOINT, params);
};

/**
 * Lấy blog theo ID
 */
export const getBlogById = async (id: string, params?: QueryParams): Promise<SingleBlogResponse> => {
  return apiClient.get<SingleBlogResponse>(`${ENDPOINT}/${id}`, params);
};

/**
 * Tạo blog mới
 */
export const createBlog = async (
  data: Omit<Blog, 'code' | 'id' | 'createdAt' | 'updatedAt'>
): Promise<SingleBlogResponse> => {
  return apiClient.post<SingleBlogResponse>(ENDPOINT, data);
};

/**
 * Cập nhật blog
 */
export const updateBlog = async (
  id: string,
  data: Partial<Omit<Blog, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<SingleBlogResponse> => {
  return apiClient.put<SingleBlogResponse>(`${ENDPOINT}/${id}`, data);
};

/**
 * Xóa blog
 */
export const deleteBlog = async (
  id: string
): Promise<{ deleted: number; success: boolean }> => {
  return apiClient.delete<{ deleted: number; success: boolean }>(`${ENDPOINT}/${id}`);
};