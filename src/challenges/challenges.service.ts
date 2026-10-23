import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ChallengesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  listActive() {
    return this.prisma.challenge.findMany({ where: { active: true } });
  }

  async join(userId: string, challengeId: string) {
    const challenge = await this.prisma.challenge.findFirst({
      where: { id: challengeId, active: true },
    });
    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    const existing = await this.prisma.userChallenge.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
    });
    if (existing) return existing;

    try {
      return await this.prisma.userChallenge.create({
        data: { userId, challengeId },
        include: { challenge: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Already joined');
      }
      throw error;
    }
  }

  findMine(userId: string) {
    return this.prisma.userChallenge.findMany({
      where: { userId },
      include: { challenge: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async incrementProgress(userId: string, amount = 1) {
    const active = await this.prisma.userChallenge.findMany({
      where: { userId, completedAt: null },
      include: { challenge: true },
    });

    for (const uc of active) {
      const progress = Math.min(uc.progress + amount, uc.challenge.targetCount);
      const completed = progress >= uc.challenge.targetCount;
      await this.prisma.userChallenge.update({
        where: { id: uc.id },
        data: {
          progress,
          completedAt: completed ? new Date() : null,
        },
      });

      if (completed) {
        await this.prisma.user.update({
          where: { id: userId },
          data: { ecoPoints: { increment: uc.challenge.rewardPoints } },
        });
        await this.notifications.create(
          userId,
          '¡Reto completado!',
          `Ganaste ${uc.challenge.rewardPoints} ecoPoints por "${uc.challenge.title}".`,
        );
        const school = await this.prisma.school.findUnique({
          where: { userId },
        });
        if (school) {
          await this.prisma.school.update({
            where: { id: school.id },
            data: { ecoPoints: { increment: uc.challenge.rewardPoints } },
          });
        }
      }
    }
  }

  adminCreate(data: {
    title: string;
    description: string;
    targetCount?: number;
    rewardPoints?: number;
    active?: boolean;
  }) {
    return this.prisma.challenge.create({
      data: {
        title: data.title,
        description: data.description,
        targetCount: data.targetCount ?? 5,
        rewardPoints: data.rewardPoints ?? 50,
        active: data.active ?? true,
      },
    });
  }
}
