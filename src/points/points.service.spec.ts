import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PointsService } from './points.service';

describe('PointsService', () => {
  let service: PointsService;

  const prisma = {
    recyclingPoint: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PointsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(PointsService);
    jest.clearAllMocks();
  });

  it('findBySlug throws NotFoundException when missing', async () => {
    prisma.recyclingPoint.findUnique.mockResolvedValue(null);

    await expect(service.findBySlug('missing-slug')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('findAll applies bbox filter to prisma where', async () => {
    prisma.recyclingPoint.findMany.mockResolvedValue([]);
    prisma.recyclingPoint.count.mockResolvedValue(0);

    await service.findAll(
      undefined,
      undefined,
      undefined,
      1,
      50,
      100,
      '4.5,-74.2,4.7,-74.0',
    );

    expect(prisma.recyclingPoint.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          latitude: { gte: 4.5, lte: 4.7 },
          longitude: { gte: -74.2, lte: -74.0 },
        },
      }),
    );
  });
});
