import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import api from '../services/api';
import { endpoints } from '../constants/api';
import { Establishment, Event } from '../types';

const PAGE_SIZE = 20;

export function useNearbyEstablishments(latitude: number, longitude: number, radius = 10) {
  return useQuery({
    queryKey: ['establishments', 'nearby', latitude, longitude, radius],
    queryFn: async () => {
      const { data } = await api.get(endpoints.establishments.nearby, {
        params: { latitude, longitude, radius },
      });
      return data as Establishment[];
    },
    enabled: !!latitude && !!longitude,
  });
}

export function useSearchEstablishments(
  query: string,
  categoryId?: string,
  latitude?: number,
  longitude?: number
) {
  return useInfiniteQuery({
    queryKey: ['establishments', 'search', query, categoryId],
    queryFn: async ({ pageParam = 0 }) => {
      const { data } = await api.get(endpoints.establishments.search, {
        params: { q: query, categoryId, latitude, longitude, take: PAGE_SIZE, skip: pageParam },
      });
      return data as Establishment[];
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.length < PAGE_SIZE) return undefined;
      return allPages.length * PAGE_SIZE;
    },
    enabled: query.length > 0,
  });
}

export function useFavoriteEstablishments() {
  return useInfiniteQuery({
    queryKey: ['favorites'],
    queryFn: async ({ pageParam = 0 }) => {
      const { data } = await api.get(endpoints.favorites.list, {
        params: { take: PAGE_SIZE, skip: pageParam },
      });
      return data?.favorites || data || [];
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.length < PAGE_SIZE) return undefined;
      return allPages.length * PAGE_SIZE;
    },
  });
}

export function useEvents() {
  return useInfiniteQuery({
    queryKey: ['events'],
    queryFn: async ({ pageParam = 0 }) => {
      const { data } = await api.get(endpoints.events.list, {
        params: { take: PAGE_SIZE, skip: pageParam },
      });
      return data?.events || data || [];
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.length < PAGE_SIZE) return undefined;
      return allPages.length * PAGE_SIZE;
    },
  });
}

export function useEstablishment(id: string) {
  return useQuery({
    queryKey: ['establishment', id],
    queryFn: async () => {
      const { data } = await api.get(endpoints.establishments.details(id));
      return data as Establishment;
    },
    enabled: !!id,
  });
}
