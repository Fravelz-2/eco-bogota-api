import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

type AuthResponse = { accessToken: string };
type MeResponse = { user: { email: string } };
type ReportsMeResponse = { data: unknown[] } | unknown[];

describe('Auth and Reports (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const testEmail = `e2e-${Date.now()}@test.ecobogota.local`;
  let accessToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await prisma.report.deleteMany({ where: { user: { email: testEmail } } });
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await app.close();
  });

  it('POST /auth/register', () => {
    return request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: testEmail,
        password: 'testpass123',
        name: 'E2E User',
      })
      .expect(201)
      .expect((res) => {
        const body = res.body as AuthResponse;
        expect(body.accessToken).toBeDefined();
        accessToken = body.accessToken;
      });
  });

  it('GET /auth/me', () => {
    return request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200)
      .expect((res) => {
        const body = res.body as MeResponse;
        expect(body.user.email).toBe(testEmail);
      });
  });

  it('POST /reports', () => {
    return request(app.getHttpServer())
      .post('/api/v1/reports')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        type: 'OTHER',
        description: 'E2E test report',
        latitude: 4.6097,
        longitude: -74.0817,
      })
      .expect(201);
  });

  it('GET /reports/me', () => {
    return request(app.getHttpServer())
      .get('/api/v1/reports/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200)
      .expect((res) => {
        const body = res.body as ReportsMeResponse;
        const list = Array.isArray(body) ? body : body.data;
        expect(list.length).toBeGreaterThanOrEqual(1);
      });
  });

  it('GET /reports returns 403 for citizen (moderator-only)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/reports')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(403);
  });

  it('PATCH /reports/:id/status returns 403 for citizen', async () => {
    const mine = await request(app.getHttpServer())
      .get('/api/v1/reports/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    const body = mine.body as { data?: { id: string }[] } | { id: string }[];
    const list = Array.isArray(body) ? body : (body.data ?? []);
    const id = list[0]?.id;
    expect(id).toBeDefined();

    return request(app.getHttpServer())
      .patch(`/api/v1/reports/${id}/status`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ status: 'RESOLVED' })
      .expect(403);
  });
});
