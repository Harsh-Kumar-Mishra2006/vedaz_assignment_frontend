import api from './api';
import { type ExpertsResponse, type ExpertDetailResponse } from '../types';

export const expertService = {
  async getExperts(
    page: number = 1, 
    limit: number = 6, 
    search: string = '', 
    category: string = ''
  ): Promise<ExpertsResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search }),
      ...(category && category !== 'all' && { category })
    });
    const response = await api.get(`/experts?${params}`);
    return response.data;
  },

  async getExpertById(id: number): Promise<ExpertDetailResponse> {
    const response = await api.get(`/experts/${id}`);
    return response.data;
  },

  async getCategories(): Promise<string[]> {
    const response = await api.get('/experts/categories');
    return response.data.data;
  }
};