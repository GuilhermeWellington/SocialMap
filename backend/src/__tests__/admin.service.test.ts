import * as adminService from '../modules/admin/admin.service';

jest.mock('../config/prisma', () => ({
  user: { findMany: jest.fn(), count: jest.fn() },
  establishment: { findMany: jest.fn(), count: jest.fn(), update: jest.fn() },
  review: { delete: jest.fn(), count: jest.fn() },
  checkin: { count: jest.fn() },
  $queryRaw: jest.fn(),
}));

import prisma from '../config/prisma';
const User = prisma.user as unknown as { findMany: jest.Mock; count: jest.Mock };
const Est = prisma.establishment as unknown as { findMany: jest.Mock; count: jest.Mock; update: jest.Mock };
const Review = prisma.review as unknown as { delete: jest.Mock; count: jest.Mock };
const Checkin = prisma.checkin as unknown as { count: jest.Mock };

describe('AdminService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('listUsers', () => {
    it('should return paginated users', async () => {
      User.findMany.mockResolvedValue([{ id: 'u-1', name: 'U1' }]);
      User.count.mockResolvedValue(1);

      const result = await adminService.listUsers(20, 0);

      expect(result.users).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should search by name', async () => {
      User.findMany.mockResolvedValue([]);
      User.count.mockResolvedValue(0);

      await adminService.listUsers(20, 0, 'John');

      expect(User.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ OR: expect.any(Array) }) })
      );
    });
  });

  describe('listEstablishments', () => {
    it('should filter by status', async () => {
      Est.findMany.mockResolvedValue([]);
      Est.count.mockResolvedValue(0);

      await adminService.listEstablishments(20, 0, 'PENDING');

      expect(Est.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ status: 'PENDING' }) })
      );
    });
  });

  describe('approveEstablishment', () => {
    it('should approve', async () => {
      Est.update.mockResolvedValue({});

      await adminService.approveEstablishment('est-1');

      expect(Est.update).toHaveBeenCalledWith({ where: { id: 'est-1' }, data: { status: 'APPROVED' } });
    });
  });

  describe('rejectEstablishment', () => {
    it('should reject', async () => {
      Est.update.mockResolvedValue({});

      await adminService.rejectEstablishment('est-1');

      expect(Est.update).toHaveBeenCalledWith({ where: { id: 'est-1' }, data: { status: 'REJECTED' } });
    });
  });

  describe('deleteReview', () => {
    it('should delete', async () => {
      Review.delete.mockResolvedValue({});

      await adminService.deleteReview('rev-1');

      expect(Review.delete).toHaveBeenCalledWith({ where: { id: 'rev-1' } });
    });
  });

  describe('getReports', () => {
    it('should return report data', async () => {
      User.count.mockResolvedValue(10);
      Est.count.mockResolvedValueOnce(5).mockResolvedValueOnce(2);
      Checkin.count.mockResolvedValue(100);
      Review.count.mockResolvedValue(30);
      prisma.$queryRaw = jest.fn().mockResolvedValue([{ month: new Date('2024-01-01'), count: 5 }]);

      const result = await adminService.getReports();

      expect(result.totalUsers).toBe(10);
      expect(result.totalEstablishments).toBe(5);
      expect(result.totalCheckins).toBe(100);
      expect(result.totalReviews).toBe(30);
      expect(result.pendingEstablishments).toBe(2);
      expect(result.usersByMonth).toHaveLength(1);
    });
  });
});
