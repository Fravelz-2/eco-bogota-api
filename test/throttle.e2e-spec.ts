import { Controller, HttpCode, Module, Post } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Throttle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { ThrottlerExceptionFilter } from '../src/common/throttler-exception.filter';

@Controller('reports')
class TestReportsController {
  @Post()
  @HttpCode(201)
  @Throttle({ reports: { limit: 2, ttl: 60_000 } })
  create() {
    return { ok: true };
  }
}

@Module({
  imports: [
    ThrottlerModule.forRoot([{ name: 'reports', ttl: 60_000, limit: 2 }]),
  ],
  controllers: [TestReportsController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
class ThrottleTestModule {}

describe('Rate limiting (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ThrottleTestModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new ThrottlerExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 429 with a clear message after exceeding limit', async () => {
    await request(app.getHttpServer()).post('/reports').expect(201);
    await request(app.getHttpServer()).post('/reports').expect(201);

    const blocked = await request(app.getHttpServer())
      .post('/reports')
      .expect(429);

    const body = blocked.body as { statusCode: number; message: string };
    expect(body.statusCode).toBe(429);
    expect(body.message).toContain('Demasiadas solicitudes');
  });
});
