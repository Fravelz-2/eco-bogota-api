import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserRole } from '@prisma/client';
import { cacheGet, cacheSet } from '../common/cache';
import { PrismaService } from '../prisma/prisma.service';
import { resolveJwtSecret } from '../config/security-env';

export type JwtPayload = {
  sub: string;
  email: string;
  role: UserRole;
};

const JWT_USER_CACHE_TTL_MS = 5 * 60_000;

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: resolveJwtSecret(),
    });
  }

  async validate(payload: JwtPayload) {
    const cacheKey = `jwt:user:${payload.sub}`;
    const cached = cacheGet<JwtPayload>(cacheKey);
    if (cached) return cached;

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true },
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    const result: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    cacheSet(cacheKey, result, JWT_USER_CACHE_TTL_MS);
    return result;
  }
}
