import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChallengesService } from '../challenges/challenges.service';
import {
  IMAGE_STORAGE,
  type ImageStorage,
} from '../common/image-storage.interface';
import { UsageQuotaService } from '../common/usage-quota.service';

const CATALOG: Record<
  string,
  {
    name: string;
    materialType: string;
    isRecyclable: boolean;
    bin: string;
    preparation: string;
    tip: string;
    co2SavedKg: number;
  }
> = {
  botella: {
    name: 'Botella plástica (PET)',
    materialType: 'Plástico PET',
    isRecyclable: true,
    bin: 'Plástico',
    preparation: 'Enjuaga la botella y aplástala para reciclar mejor.',
    tip: 'Retira la tapa si es de otro material.',
    co2SavedKg: 0.08,
  },
  lata: {
    name: 'Lata de aluminio',
    materialType: 'Metal',
    isRecyclable: true,
    bin: 'Metal',
    preparation: 'Enjuaga y aplasta la lata.',
    tip: 'El aluminio se recicla infinitamente.',
    co2SavedKg: 0.12,
  },
  papel: {
    name: 'Papel y cartón',
    materialType: 'Papel',
    isRecyclable: true,
    bin: 'Papel / Cartón',
    preparation: 'Mantén el material seco.',
    tip: 'No recicles papel manchado con grasa.',
    co2SavedKg: 0.05,
  },
  default: {
    name: 'Residuo clasificado',
    materialType: 'Mixto',
    isRecyclable: true,
    bin: 'Consultar punto ecológico',
    preparation: 'Separa por material antes de depositar.',
    tip: 'Usa el mapa para encontrar el punto más cercano.',
    co2SavedKg: 0.06,
  },
};

@Injectable()
export class ClassificationsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(IMAGE_STORAGE) private readonly storage: ImageStorage,
    private readonly challenges: ChallengesService,
    private readonly usageQuota: UsageQuotaService,
  ) {}

  async classify(
    userId: string | undefined,
    hint?: string,
    imageBase64?: string,
  ) {
    if (userId) {
      await this.usageQuota.assertClassificationQuota(userId);
    }
    const key = hint?.toLowerCase().includes('lata')
      ? 'lata'
      : hint?.toLowerCase().includes('papel')
        ? 'papel'
        : hint?.toLowerCase().includes('botella')
          ? 'botella'
          : 'default';

    const result = CATALOG[key] ?? CATALOG.default;

    let imageUrl: string | undefined;
    if (imageBase64) {
      imageUrl = await this.storage.saveBase64(imageBase64, 'classification');
    }

    const saved = await this.prisma.classification.create({
      data: {
        userId,
        materialName: result.name,
        materialType: result.materialType,
        isRecyclable: result.isRecyclable,
        bin: result.bin,
        preparation: result.preparation,
        tip: result.tip,
        co2SavedKg: result.co2SavedKg,
        imageUrl,
      },
    });

    if (userId) {
      await this.challenges.incrementProgress(userId);
    }

    return saved;
  }

  async userStats(userId: string) {
    const [aggregate, participationDaysRow, challengesCompleted] =
      await Promise.all([
        this.prisma.classification.aggregate({
          where: { userId },
          _count: { id: true },
          _sum: { co2SavedKg: true },
        }),
        this.prisma.$queryRaw<[{ count: bigint }]>`
          SELECT COUNT(DISTINCT DATE_TRUNC('day', "createdAt")) AS count
          FROM "Classification"
          WHERE "userId" = ${userId}
        `,
        this.prisma.userChallenge.count({
          where: { userId, completedAt: { not: null } },
        }),
      ]);

    const count = aggregate._count.id;
    const co2AvoidedKg = aggregate._sum.co2SavedKg ?? 0;
    const participationDays = Number(participationDaysRow[0]?.count ?? 0);

    return {
      classificationsCount: count,
      recycledKg: count * 0.25,
      co2AvoidedKg: Math.round(co2AvoidedKg * 10) / 10,
      participationDays,
      challengesCompleted,
    };
  }
}
