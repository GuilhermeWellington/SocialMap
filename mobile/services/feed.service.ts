import api from './api';
import { endpoints } from '../constants/api';
import type { FeedData } from '../types';

export async function getFeed(limit?: number, offset?: number) {
  const { data } = await api.get(endpoints.feed, { params: { limit, offset } });
  return data as FeedData;
}
