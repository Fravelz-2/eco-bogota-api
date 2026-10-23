import { Test, TestingModule } from '@nestjs/testing';
import { IMAGE_STORAGE } from '../common/image-storage.interface';
import { ChallengesService } from '../challenges/challenges.service';
import { PrismaService } from '../prisma/prisma.service';
import { UsageQuotaService } from '../common/usage-quota.service';
import { ClassificationsService } from './classifications.service';

describe('ClassificationsService', () => {
  let service: ClassificationsService;

  const prisma = {
    classification: {
      create: jest.fn(),
      aggregate: jest.fn(),
      findMany: jest.fn(),
    },
    userChallenge: {
      count: jest.fn(),
    },
    $queryRaw: jest.fn(),
  };

  const storage = {
    saveBase64: jest.fn(),
  };

  const challenges = {
    incrementProgress: jest.fn(),
  };

  const usageQuota = {
    assertClassificationQuota: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClassificationsService,
        { provide: PrismaService, useValue: prisma },
        { provide: IMAGE_STORAGE, useValue: storage },
        { provide: ChallengesService, useValue: challenges },
        { provide: UsageQuotaService, useValue: usageQuota },
      ],
    }).compile();

    service = module.get(ClassificationsService);
    jest.clearAllMocks();
  });

  it('classify persists catalog result for botella hint', async () => {
    const saved = {
      id: 'c1',
      materialName: 'Botella plástica (PET)',
      materialType: 'Plástico PET',
      isRecyclable: true,
      bin: 'Plástico',
      preparation: 'Enjuaga',
      tip: 'Tapa',
      co2SavedKg: 0.08,
    };
    prisma.classification.create.mockResolvedValue(saved);

    const result = await service.classify('user-1', 'botella pet');

    expect(prisma.classification.create).toHaveBeenCalled();
    expect(result.materialName).toContain('Botella');
  });

  it('userStats uses aggregate instead of loading all rows', async () => {
    prisma.classification.aggregate.mockResolvedValue({
      _count: { id: 5 },
      _sum: { co2SavedKg: 0.4 },
    });
    prisma.classification.findMany.mockResolvedValue([
      { createdAt: new Date('2026-01-01') },
      { createdAt: new Date('2026-01-02') },
    ]);
    prisma.$queryRaw.mockResolvedValue([{ count: BigInt(2) }]);
    prisma.userChallenge.count.mockResolvedValue(2);

    const stats = await service.userStats('user-1');

    expect(prisma.classification.aggregate).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      _count: { id: true },
      _sum: { co2SavedKg: true },
    });
    expect(stats.classificationsCount).toBe(5);
    expect(stats.co2AvoidedKg).toBe(0.4);
    expect(stats.participationDays).toBe(2);
    expect(stats.challengesCompleted).toBe(2);
  });
});
