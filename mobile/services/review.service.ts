import api from './api';
import { endpoints } from '../constants/api';

export type CreateReviewDTO = {
  rating: number;
  comment?: string;
  establishmentId: string;
};

export async function createReview(data: CreateReviewDTO) {
  const response = await api.post(endpoints.reviews.create, data);
  return response.data;
}

export async function listReviews(establishmentId: string, page = 1, limit = 10) {
  const response = await api.get(endpoints.reviews.list, {
    params: { establishmentId, page, limit },
  });
  return response.data;
}
