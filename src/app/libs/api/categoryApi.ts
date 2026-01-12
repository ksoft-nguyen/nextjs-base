import { QueryParams } from '@/app/types';
import { apiClient } from './client';
import { Category } from '@/app/types/categories';

// API endpoint
const ENDPOINT = '/categories';

// Response interfaces
export interface Response {
  rows: Category[];
  success: boolean;
}

export const getCategories = async (
  params: QueryParams = {}
): Promise<Response> => {
  return apiClient.get<Response>(ENDPOINT, params);
};