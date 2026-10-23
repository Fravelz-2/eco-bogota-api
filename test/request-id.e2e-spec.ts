import { INestApplication } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppController } from '../src/app.controller';
import { RequestIdMiddleware } from '../src/common/request-id.middleware';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Request ID (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: PrismaService,
          useValue: { $queryRaw: jest.fn().mockResolvedValue([{ ok: 1 }]) },
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    const requestId = new RequestIdMiddleware();
    app.use((req: Request, res: Response, next: NextFunction) =>
      requestId.use(req, res, next),
    );
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('generates X-Request-Id when missing', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);
    expect(res.headers['x-request-id']).toBeDefined();
    expect(String(res.headers['x-request-id']).length).toBeGreaterThan(0);
  });

  it('propagates client X-Request-Id', async () => {
    const customId = 'test-correlation-abc-123';
    const res = await request(app.getHttpServer())
      .get('/api/v1/health')
      .set('X-Request-Id', customId)
      .expect(200);
    expect(res.headers['x-request-id']).toBe(customId);
  });
});
