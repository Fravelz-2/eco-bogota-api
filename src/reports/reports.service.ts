import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ReportStatus } from '@prisma/client';
import { paginatedFindMany } from '../common/pagination';
import {
  IMAGE_STORAGE,
  type ImageStorage,
} from '../common/image-storage.interface';
import { UsageQuotaService } from '../common/usage-quota.service';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(IMAGE_STORAGE) private readonly storage: ImageStorage,
    private readonly usageQuota: UsageQuotaService,
  ) {}

  async create(data: CreateReportDto & { userId?: string }) {
    if (data.userId) {
      await this.usageQuota.assertReportQuota(data.userId);
    }
    const { imageBase64, ...rest } = data;
    let imageUrl: string | undefined;
    if (imageBase64) {
      imageUrl = await this.storage.saveBase64(imageBase64, 'report');
    }
    return this.prisma.report.create({ data: { ...rest, imageUrl } });
  }

  findAll(status?: ReportStatus, page = 1, limit = 50) {
    const where = status ? { status } : undefined;
    return paginatedFindMany(
      ({ skip, take }) =>
        this.prisma.report.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take,
        }),
      () => this.prisma.report.count({ where }),
      page,
      limit,
    );
  }

  findByUser(userId: string, page = 1, limit = 50) {
    const where = { userId };
    return paginatedFindMany(
      ({ skip, take }) =>
        this.prisma.report.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take,
        }),
      () => this.prisma.report.count({ where }),
      page,
      limit,
    );
  }

  findPublicMap(limit = 200) {
    return this.prisma.report.findMany({
      where: { status: ReportStatus.RESOLVED },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        type: true,
        status: true,
        latitude: true,
        longitude: true,
        address: true,
        createdAt: true,
      },
    });
  }

  async updateStatus(id: string, status: ReportStatus, reason?: string) {
    if (status === ReportStatus.REJECTED && !reason?.trim()) {
      throw new BadRequestException('Reject reason is required');
    }
    try {
      return await this.prisma.report.update({
        where: { id },
        data: {
          status,
          ...(reason?.trim() ? { moderationNote: reason.trim() } : {}),
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Report ${id} not found`);
      }
      throw error;
    }
  }
}
