import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SchoolsService {
  constructor(private readonly prisma: PrismaService) {}

  rankings(limit = 20) {
    return this.prisma.school.findMany({
      orderBy: { ecoPoints: 'desc' },
      take: limit,
    });
  }

  async findMine(userId: string) {
    return this.prisma.school.findUnique({ where: { userId } });
  }
}
