import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { paginatedFindMany } from '../common/pagination';
import { CreateArticleDto, UpdateArticleDto } from './dto/admin-article.dto';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard() {
    const [
      classifications,
      reports,
      pendingReports,
      verifiedRecyclers,
      schools,
    ] = await Promise.all([
      this.prisma.classification.count(),
      this.prisma.report.count(),
      this.prisma.report.count({ where: { status: 'PENDING' } }),
      this.prisma.recyclerProfile.count({ where: { status: 'VERIFIED' } }),
      this.prisma.school.findMany({ orderBy: { ecoPoints: 'desc' }, take: 10 }),
    ]);

    return {
      classifications,
      reports,
      pendingReports,
      verifiedRecyclers,
      schoolRankings: schools,
      co2AvoidedKg: classifications * 0.08,
    };
  }

  async publicDashboard() {
    const [classifications, reports, verifiedRecyclers] = await Promise.all([
      this.prisma.classification.count(),
      this.prisma.report.count(),
      this.prisma.recyclerProfile.count({ where: { status: 'VERIFIED' } }),
    ]);

    return {
      classifications,
      reports,
      verifiedRecyclers,
    };
  }

  articles(page = 1, limit = 50) {
    const where = { published: true };
    return paginatedFindMany(
      ({ skip, take }) =>
        this.prisma.article.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take,
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            category: true,
            published: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
      () => this.prisma.article.count({ where }),
      page,
      limit,
    );
  }

  async findArticleBySlug(slug: string) {
    const article = await this.prisma.article.findFirst({
      where: { slug, published: true },
    });
    if (!article) {
      throw new NotFoundException('Article not found');
    }
    return article;
  }

  createArticle(dto: CreateArticleDto) {
    return this.prisma.article.create({ data: dto });
  }

  async updateArticle(id: string, dto: UpdateArticleDto) {
    try {
      return await this.prisma.article.update({ where: { id }, data: dto });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Article ${id} not found`);
      }
      throw error;
    }
  }

  async removeArticle(id: string) {
    try {
      return await this.prisma.article.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Article ${id} not found`);
      }
      throw error;
    }
  }

  async timeseries(days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [classifications, reports] = await Promise.all([
      this.prisma.classification.findMany({
        where: { createdAt: { gte: since } },
        select: { createdAt: true },
      }),
      this.prisma.report.findMany({
        where: { createdAt: { gte: since } },
        select: { createdAt: true },
      }),
    ]);

    const bucket = (rows: { createdAt: Date }[]) => {
      const map = new Map<string, number>();
      for (const row of rows) {
        const key = row.createdAt.toISOString().slice(0, 10);
        map.set(key, (map.get(key) ?? 0) + 1);
      }
      return [...map.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, count]) => ({ date, count }));
    };

    return {
      classifications: bucket(classifications),
      reports: bucket(reports),
    };
  }
}
