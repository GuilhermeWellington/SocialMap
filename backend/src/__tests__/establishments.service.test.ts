import * as establishmentsService from '../modules/establishments/establishments.service';

jest.mock('../config/prisma', () => ({
  establishment: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
}));

import prisma from '../config/prisma';
const Est = prisma.establishment as unknown as {
  findUnique: jest.Mock;
  findMany: jest.Mock;
  create: jest.Mock;
  update: jest.Mock;
  count: jest.Mock;
};

const baseEst = {
  id: 'est-1',
  name: 'Test Bar',
  description: 'A test bar',
  latitude: -23.5505,
  longitude: -46.6333,
  categoryId: 'cat-1',
  category: { id: 'cat-1', name: 'Bares' },
  ownerId: 'user-1',
  owner: { id: 'user-1', name: 'Owner' },
  status: 'APPROVED',
  rating: 4.5,
  reviewCount: 10,
  priceRange: 2,
  featured: false,
  viewCount: 100,
  address: null,
  phone: null,
  website: null,
  whatsapp: null,
  instagram: null,
  openTime: null,
  closeTime: null,
  openOnWeekends: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  photos: [],
  _count: { reviews: 10, favorites: 5, checkins: 3 },
};

describe('EstablishmentsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findNearby', () => {
    it('should return establishments within radius', async () => {
      Est.findMany.mockResolvedValue([baseEst]);

      const result = await establishmentsService.findNearby(-23.5505, -46.6333, 10);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Test Bar');
      expect(typeof result[0].distance).toBe('number');
    });

    it('should filter by category', async () => {
      Est.findMany.mockResolvedValue([baseEst]);

      await establishmentsService.findNearby(-23.5505, -46.6333, 10, 'cat-1');

      expect(Est.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ categoryId: 'cat-1' }) })
      );
    });
  });

  describe('search', () => {
    it('should search by name', async () => {
      Est.findMany.mockResolvedValue([baseEst]);

      const result = await establishmentsService.search('Test');

      expect(result).toHaveLength(1);
    });

    it('should sort by rating', async () => {
      Est.findMany.mockResolvedValue([baseEst]);

      await establishmentsService.search('', undefined, 'rating', 'desc');

      expect(Est.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy: { rating: 'desc' } })
      );
    });
  });

  describe('findById', () => {
    it('should return by id', async () => {
      Est.findUnique.mockResolvedValue(baseEst);

      const result = await establishmentsService.findById('est-1');

      expect(result.id).toBe('est-1');
    });

    it('should throw 404', async () => {
      Est.findUnique.mockResolvedValue(null);

      await expect(establishmentsService.findById('x')).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('create', () => {
    it('should create a new establishment', async () => {
      const data = { name: 'New Bar', description: 'D', latitude: -23.5, longitude: -46.6, categoryId: 'cat-1' };
      Est.create.mockResolvedValue(baseEst);

      const result = await establishmentsService.create(data as any, 'user-1');

      expect(result.name).toBe('Test Bar');
      expect(Est.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ ...data, ownerId: 'user-1' }) })
      );
    });
  });

  describe('update', () => {
    it('should update owned establishment', async () => {
      Est.findUnique.mockResolvedValue({ ...baseEst, ownerId: 'user-1' });
      Est.update.mockResolvedValue({ ...baseEst, name: 'Updated' });

      const result = await establishmentsService.update('est-1', { name: 'Updated' }, 'user-1');

      expect(result.name).toBe('Updated');
    });

    it('should throw 403 if not owner', async () => {
      Est.findUnique.mockResolvedValue({ ...baseEst, ownerId: 'other' });

      await expect(establishmentsService.update('est-1', { name: 'X' }, 'user-1')).rejects.toMatchObject({ statusCode: 403 });
    });
  });

  describe('getAll', () => {
    it('should return paginated', async () => {
      Est.findMany.mockResolvedValue([baseEst]);
      Est.count.mockResolvedValue(1);

      const result = await establishmentsService.getAll(20, 0);

      expect(result.establishments).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });
});
