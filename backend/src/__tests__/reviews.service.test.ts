import * as reviewsService from '../modules/reviews/reviews.service';

jest.mock('../config/prisma', () => ({
  review: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    aggregate: jest.fn(),
  },
  establishment: { update: jest.fn() },
}));

import prisma from '../config/prisma';
const Review = prisma.review as unknown as {
  findUnique: jest.Mock;
  findMany: jest.Mock;
  create: jest.Mock;
  update: jest.Mock;
  delete: jest.Mock;
  count: jest.Mock;
  aggregate: jest.Mock;
};
const EstUpdate = prisma.establishment as unknown as { update: jest.Mock };

const mockReview = {
  id: 'rev-1',
  rating: 4,
  comment: 'Great!',
  userId: 'user-1',
  establishmentId: 'est-1',
  likes: 0,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  user: { id: 'user-1', name: 'User', avatar: null },
  photos: [],
};

describe('ReviewsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const input = { rating: 5, comment: 'Excellent!', establishmentId: 'est-1' };

    it('should create a review', async () => {
      Review.findUnique.mockResolvedValue(null);
      Review.create.mockResolvedValue(mockReview);
      Review.aggregate.mockResolvedValue({ _avg: { rating: 4.5 }, _count: { rating: 2 } });
      EstUpdate.update.mockResolvedValue({});

      const result = await reviewsService.create(input, 'user-1');

      expect(result.id).toBe('rev-1');
      expect(Review.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ rating: 5, userId: 'user-1' }) })
      );
    });

    it('should throw 409 if duplicate', async () => {
      Review.findUnique.mockResolvedValue(mockReview);

      await expect(reviewsService.create(input, 'user-1')).rejects.toMatchObject({ statusCode: 409 });
    });
  });

  describe('update', () => {
    it('should update own review', async () => {
      Review.findUnique.mockResolvedValue(mockReview);
      Review.update.mockResolvedValue({ ...mockReview, rating: 3 });
      Review.aggregate.mockResolvedValue({ _avg: { rating: 3.5 }, _count: { rating: 2 } });
      EstUpdate.update.mockResolvedValue({});

      const result = await reviewsService.update('rev-1', 'user-1', { rating: 3 });

      expect(result.rating).toBe(3);
    });

    it('should throw 403 if not owner', async () => {
      Review.findUnique.mockResolvedValue(mockReview);

      await expect(reviewsService.update('rev-1', 'other', { rating: 3 })).rejects.toMatchObject({ statusCode: 403 });
    });
  });

  describe('remove', () => {
    it('should remove own review', async () => {
      Review.findUnique.mockResolvedValue(mockReview);
      Review.delete.mockResolvedValue(mockReview);
      Review.aggregate.mockResolvedValue({ _avg: { rating: 4 }, _count: { rating: 1 } });
      EstUpdate.update.mockResolvedValue({});

      await reviewsService.remove('rev-1', 'user-1');

      expect(Review.delete).toHaveBeenCalledWith({ where: { id: 'rev-1' } });
    });

    it('should throw 403 if not owner', async () => {
      Review.findUnique.mockResolvedValue(mockReview);

      await expect(reviewsService.remove('rev-1', 'other')).rejects.toMatchObject({ statusCode: 403 });
    });
  });

  describe('findByEstablishment', () => {
    it('should return reviews', async () => {
      Review.findMany.mockResolvedValue([mockReview]);
      Review.count.mockResolvedValue(1);

      const result = await reviewsService.findByEstablishment('est-1');

      expect(result.reviews).toHaveLength(1);
    });
  });

  describe('findByUser', () => {
    it('should return user reviews', async () => {
      Review.findMany.mockResolvedValue([mockReview]);
      Review.count.mockResolvedValue(1);

      const result = await reviewsService.findByUser('user-1');

      expect(result.reviews).toHaveLength(1);
    });
  });
});
