import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RecyclerStatus, UserRole } from '@prisma/client';
import { paginatedFindMany } from '../common/pagination';
import { ApplyRecyclerDto } from './dto/apply-recycler.dto';

@Injectable()
export class RecyclersService {
  constructor(private readonly prisma: PrismaService) {}

  findVerified(material?: string, page = 1, limit = 50, maxLimit = 100) {
    const where = {
      status: RecyclerStatus.VERIFIED,
      ...(material ? { materials: { has: material } } : {}),
    };
    return paginatedFindMany(
      ({ skip, take }) =>
        this.prisma.recyclerProfile.findMany({
          where,
          orderBy: { name: 'asc' },
          skip,
          take,
        }),
      () => this.prisma.recyclerProfile.count({ where }),
      page,
      limit,
      maxLimit,
    );
  }

  findByUserId(userId: string) {
    return this.prisma.recyclerProfile.findUnique({ where: { userId } });
  }

  async apply(userId: string, data: ApplyRecyclerDto) {
    const existing = await this.prisma.recyclerProfile.findUnique({
      where: { userId },
    });
    if (existing) {
      if (existing.status === RecyclerStatus.PENDING) {
        return existing;
      }
      throw new ConflictException('Recycler application already submitted');
    }

    try {
      return await this.prisma.recyclerProfile.create({
        data: { ...data, userId, status: RecyclerStatus.PENDING },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Recycler application already submitted');
      }
      throw error;
    }
  }

  async verify(id: string) {
    try {
      const profile = await this.prisma.recyclerProfile.update({
        where: { id },
        data: { status: RecyclerStatus.VERIFIED, verifiedAt: new Date() },
      });
      if (profile.userId) {
        await this.prisma.user.update({
          where: { id: profile.userId },
          data: { role: UserRole.RECYCLER },
        });
      }
      return profile;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Recycler ${id} not found`);
      }
      throw error;
    }
  }

  async reject(id: string) {
    try {
      return await this.prisma.recyclerProfile.update({
        where: { id },
        data: { status: RecyclerStatus.REJECTED },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Recycler ${id} not found`);
      }
      throw error;
    }
  }

  findPending(page = 1, limit = 50) {
    const where = { status: RecyclerStatus.PENDING };
    return paginatedFindMany(
      ({ skip, take }) =>
        this.prisma.recyclerProfile.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take,
        }),
      () => this.prisma.recyclerProfile.count({ where }),
      page,
      limit,
    );
  }
}
