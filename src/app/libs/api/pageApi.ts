import { QueryParams } from '@/app/types';
import { apiClient } from './client';
import { Page } from '@/app/types/pageType';

// API endpoint
const ENDPOINT = '/pages';

// Response interfaces
export interface PageResponse {
  rows: Page[];
  count: number;
  success: boolean;
}

export interface SinglePageResponse {
  data: Page;
  success: boolean;
}

/**
 * Lấy danh sách page với phân trang và lọc
 */
export const getPages = async (
  params: QueryParams = {}
): Promise<PageResponse> => {
  return apiClient.get<PageResponse>(ENDPOINT, params);
};

/**
 * Lấy page theo ID
 */
export const getPageById = async (id: string, params?: QueryParams): Promise<SinglePageResponse> => {
  return apiClient.get<SinglePageResponse>(`${ENDPOINT}/${id}`, params);
};

/**
 * Cập nhật page
 */
export const updatePage = async (
  id: string,
  data: Partial<Omit<Page, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<SinglePageResponse> => {
  return apiClient.put<SinglePageResponse>(`${ENDPOINT}/${id}`, data);
};