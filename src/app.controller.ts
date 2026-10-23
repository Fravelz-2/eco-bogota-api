import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { throttleEnv } from './config/throttle-env';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  @Throttle({
    health: {
      limit: throttleEnv.health.limit,
      ttl: throttleEnv.health.ttl,
    },
  })
  async health(@Res({ passthrough: true }) res: Response) {
    let database: 'ok' | 'error' = 'ok';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      database = 'error';
    }

    if (database === 'error') {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }

    return {
      status: database === 'ok' ? 'ok' : 'degraded',
      service: 'eco-bogota-api',
      database,
    };
  }
}
