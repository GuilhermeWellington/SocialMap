import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { endpoints } from '../constants/api';
import { Category } from '../types';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get(endpoints.categories);
      return data as Category[];
    },
    staleTime: 300_000,
  });
}
