import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ReportStatus } from '@prisma/client';
import { IMAGE_STORAGE } from '../common/image-storage.interface';
import { UsageQuotaService } from '../common/usage-quota.service';
import { PrismaService } from '../prisma/prisma.service';
import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  let service: ReportsService;

  const prisma = {
    report: {
      findMany: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        { provide: PrismaService, useValue: prisma },
        { provide: IMAGE_STORAGE, useValue: { saveBase64: jest.fn() } },
        {
          provide: UsageQuotaService,
          useValue: { assertReportQuota: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(ReportsService);
    jest.clearAllMocks();
  });

  it('findPublicMap only queries RESOLVED (approved) reports', async () => {
    prisma.report.findMany.mockResolvedValue([]);

    await service.findPublicMap(50);

    expect(prisma.report.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: ReportStatus.RESOLVED },
      }),
    );
  });

  it('updateStatus requires reason when rejecting', async () => {
    await expect(
      service.updateStatus('r1', ReportStatus.REJECTED),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.report.update).not.toHaveBeenCalled();
  });

  it('updateStatus stores moderationNote on reject', async () => {
    prisma.report.update.mockResolvedValue({
      id: 'r1',
      status: ReportStatus.REJECTED,
    });

    await service.updateStatus('r1', ReportStatus.REJECTED, '  spam foto  ');

    expect(prisma.report.update).toHaveBeenCalledWith({
      where: { id: 'r1' },
      data: {
        status: ReportStatus.REJECTED,
        moderationNote: 'spam foto',
      },
    });
  });

  it('updateStatus approves without reason', async () => {
    prisma.report.update.mockResolvedValue({
      id: 'r1',
      status: ReportStatus.RESOLVED,
    });

    await service.updateStatus('r1', ReportStatus.RESOLVED);

    expect(prisma.report.update).toHaveBeenCalledWith({
      where: { id: 'r1' },
      data: { status: ReportStatus.RESOLVED },
    });
  });
});
