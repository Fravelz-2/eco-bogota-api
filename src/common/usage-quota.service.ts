import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { quotaEnv } from '../config/quota-env';

function startOfUtcDay(): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

@Injectable()
export class UsageQuotaService {
  constructor(private readonly prisma: PrismaService) {}

  async assertClassificationQuota(userId: string): Promise<void> {
    const count = await this.prisma.classification.count({
      where: { userId, createdAt: { gte: startOfUtcDay() } },
    });
    if (count >= quotaEnv.classificationsDaily) {
      throw new HttpException(
        'Has alcanzado el límite diario de clasificaciones. Intenta mañana.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  async assertReportQuota(userId: string): Promise<void> {
    const count = await this.prisma.report.count({
      where: { userId, createdAt: { gte: startOfUtcDay() } },
    });
    if (count >= quotaEnv.reportsDaily) {
      throw new HttpException(
        'Has alcanzado el límite diario de reportes. Intenta mañana.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }
}
