import { HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Response } from 'express';
import { AppController } from './app.controller';
import { PrismaService } from './prisma/prisma.service';

function mockRes(): { res: Response; status: jest.Mock } {
  const status = jest.fn().mockReturnThis();
  return { res: { status } as unknown as Response, status };
}

describe('AppController', () => {
  it('health returns database ok when ping succeeds', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: PrismaService, useValue: prisma }],
    }).compile();

    const controller = module.get(AppController);
    const { res, status } = mockRes();
    await expect(controller.health(res)).resolves.toEqual({
      status: 'ok',
      service: 'eco-bogota-api',
      database: 'ok',
    });
    expect(status).not.toHaveBeenCalled();
  });

  it('health returns degraded with 503 when database ping fails', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockRejectedValue(new Error('down')),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: PrismaService, useValue: prisma }],
    }).compile();

    const controller = module.get(AppController);
    const { res, status } = mockRes();
    await expect(controller.health(res)).resolves.toEqual({
      status: 'degraded',
      service: 'eco-bogota-api',
      database: 'error',
    });
    expect(status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
  });
});
