import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { cacheGetOrSet } from '../common/cache';
import { paginatedFindMany } from '../common/pagination';
import { parseBbox } from '../common/bbox';
import { CreatePointDto, UpdatePointDto } from './dto/admin-point.dto';

const POINTS_CACHE_TTL_MS = 60_000;

@Injectable()
export class PointsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    lat?: number,
    lng?: number,
    material?: string,
    page = 1,
    limit = 50,
    maxLimit = 100,
    bbox?: string,
  ) {
    const box = parseBbox(bbox);
    const where: Prisma.RecyclingPointWhereInput = {};
    if (material) {
      where.materials = { has: material };
    }
    if (box) {
      where.latitude = { gte: box.south, lte: box.north };
      where.longitude = { gte: box.west, lte: box.east };
    }

    const result = await paginatedFindMany(
      ({ skip, take }) =>
        this.prisma.recyclingPoint.findMany({
          where,
          orderBy: { name: 'asc' },
          skip,
          take,
        }),
      () => this.prisma.recyclingPoint.count({ where }),
      page,
      limit,
      maxLimit,
    );

    let data = result.data.map((p) => ({
      ...p,
      distanceKm:
        lat != null && lng != null
          ? haversineKm(lat, lng, p.latitude, p.longitude)
          : undefined,
    }));

    if (lat != null && lng != null) {
      data = [...data].sort(
        (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
      );
    }

    return { ...result, data };
  }

  async findBySlug(slug: string) {
    return cacheGetOrSet(
      `points:slug:${slug}`,
      POINTS_CACHE_TTL_MS,
      async () => {
        const point = await this.prisma.recyclingPoint.findUnique({
          where: { slug },
        });
        if (!point) {
          throw new NotFoundException(`Point ${slug} not found`);
        }
        return point;
      },
    );
  }

  create(dto: CreatePointDto) {
    return this.prisma.recyclingPoint.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        address: dto.address,
        latitude: dto.latitude,
        longitude: dto.longitude,
        hours: dto.hours,
        materials: dto.materials,
        category: dto.category ?? 'general',
        source: dto.source,
        verifiedAt: dto.verifiedAt,
      },
    });
  }

  async update(id: string, dto: UpdatePointDto) {
    try {
      return await this.prisma.recyclingPoint.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Point ${id} not found`);
      }
      throw error;
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.recyclingPoint.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Point ${id} not found`);
      }
      throw error;
    }
  }
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return (
    Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10
  );
}
