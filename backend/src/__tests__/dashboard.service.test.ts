import * as dashboardService from '../modules/dashboard/dashboard.service';

jest.mock('../config/prisma', () => ({
  user: { count: jest.fn(), findMany: jest.fn() },
  establishment: { count: jest.fn(), findMany: jest.fn() },
  checkin: { count: jest.fn(), findMany: jest.fn() },
  review: { count: jest.fn() },
  category: { findMany: jest.fn() },
}));

import prisma from '../config/prisma';
const User = prisma.user as unknown as { count: jest.Mock; findMany: jest.Mock };
const Est = prisma.establishment as unknown as { count: jest.Mock; findMany: jest.Mock };
const Checkin = prisma.checkin as unknown as { count: jest.Mock; findMany: jest.Mock };
const Review = prisma.review as unknown as { count: jest.Mock };
const Category = prisma.category as unknown as { findMany: jest.Mock };

describe('DashboardService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getStats', () => {
    it('should return dashboard stats', async () => {
      User.count.mockResolvedValue(50);
      Est.count.mockResolvedValue(20);
      Checkin.count.mockResolvedValue(200);
      Review.count.mockResolvedValue(80);
      Checkin.findMany.mockResolvedValue([
        { id: 'ci-1', createdAt: new Date(), user: { id: 'u-1', name: 'User', avatar: null }, establishment: { id: 'est-1', name: 'Bar' } },
      ]);
      Est.findMany.mockResolvedValue([
        { id: 'est-1', name: 'Top Bar', rating: 4.8, reviewCount: 30, category: { name: 'Bares' } },
      ]);

      const result = await dashboardService.getStats();

      expect(result.totalUsers).toBe(50);
      expect(result.totalEstablishments).toBe(20);
      expect(result.totalCheckins).toBe(200);
      expect(result.totalReviews).toBe(80);
      expect(result.recentCheckins).toHaveLength(1);
      expect(result.topEstablishments).toHaveLength(1);
      expect(result.topEstablishments[0].name).toBe('Top Bar');
    });
  });

  describe('getAnalytics', () => {
    it('should return analytics data', async () => {
      const today = new Date();
      Checkin.findMany.mockResolvedValue([{ id: 'ci-1', userId: 'u-1', establishmentId: 'est-1', pointsEarned: 10, createdAt: today }]);
      User.findMany.mockResolvedValue([{ id: 'u-1', name: 'U', email: 'e@e.com', password: null, googleId: null, avatar: null, phone: null, role: 'USER', points: 0, onboardingSeen: false, pushToken: null, createdAt: today, updatedAt: today }]);
      Category.findMany.mockResolvedValue([{ id: 'c-1', name: 'Bares', slug: 'bares', icon: null, image: null, order: 0, createdAt: today, _count: { establishments: 10 } }]);

      const result = await dashboardService.getAnalytics();

      expect(result.checkinSeries).toHaveLength(30);
      expect(result.userSeries).toHaveLength(30);
      expect(result.categoryDistribution).toHaveLength(1);
      expect(result.categoryDistribution[0].name).toBe('Bares');
      expect(result.categoryDistribution[0].count).toBe(10);
    });
  });
});
