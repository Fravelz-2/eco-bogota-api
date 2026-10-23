import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import { EmailService } from '../common/email.service';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

type UserRecord = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};

type PrismaMock = {
  user: {
    findUnique: jest.Mock<Promise<unknown>, [unknown]>;
    create: jest.Mock<Promise<UserRecord>, [unknown]>;
    update: jest.Mock<Promise<unknown>, [unknown]>;
  };
  school: {
    create: jest.Mock<Promise<unknown>, [unknown]>;
  };
  $transaction: jest.Mock<
    Promise<unknown>,
    [(tx: PrismaMock) => Promise<unknown>]
  >;
};

describe('AuthService', () => {
  let service: AuthService;

  const prisma: PrismaMock = {
    user: {
      findUnique: jest.fn<Promise<unknown>, [unknown]>(),
      create: jest.fn<Promise<UserRecord>, [unknown]>(),
      update: jest.fn<Promise<unknown>, [unknown]>(),
    },
    school: {
      create: jest.fn<Promise<unknown>, [unknown]>(),
    },
    $transaction: jest.fn(async (fn: (tx: PrismaMock) => Promise<unknown>) =>
      fn(prisma),
    ),
  };

  const jwt = {
    sign: jest.fn().mockReturnValue('signed-jwt'),
  };

  const email = {
    sendPasswordReset: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
        { provide: JwtService, useValue: jwt },
        { provide: EmailService, useValue: email },
      ],
    }).compile();

    service = module.get(AuthService);
    jest.clearAllMocks();
  });

  it('register assigns CITIZEN role only', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'u1',
      email: 'user@test.co',
      name: 'User',
      role: UserRole.CITIZEN,
    });

    const result = await service.register({
      email: 'user@test.co',
      password: 'secret12',
      name: 'User',
    });

    const createArgs = prisma.user.create.mock.calls[0]?.[0] as {
      data: { email: string; role: UserRole };
    };
    expect(createArgs.data.email).toBe('user@test.co');
    expect(createArgs.data.role).toBe(UserRole.CITIZEN);
    expect(result.accessToken).toBe('signed-jwt');
    expect(result.user.role).toBe(UserRole.CITIZEN);
  });

  it('register throws ConflictException for duplicate email', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'existing' });

    await expect(
      service.register({
        email: 'user@test.co',
        password: 'secret12',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('login throws UnauthorizedException for invalid credentials', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.login({ email: 'user@test.co', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
