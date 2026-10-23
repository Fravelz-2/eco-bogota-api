import { ThrottlerModuleOptions } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import type { Request } from 'express';
import { skipThrottlerUnlessDecorated } from '../common/throttle-skip.util';
import { throttleEnv } from './throttle-env';

function resolveThrottlerStorage() {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) return undefined;
  return new ThrottlerStorageRedisService(redisUrl);
}

export function createThrottlerModuleOptions(): ThrottlerModuleOptions {
  const storage = resolveThrottlerStorage();
  const named = (
    name: string,
    ttl: number,
    limit: number,
    skipUnlessDecorated = true,
  ) => ({
    name,
    ttl,
    limit,
    ...(skipUnlessDecorated
      ? { skipIf: skipThrottlerUnlessDecorated(name) }
      : {}),
  });

  return {
    ...(storage ? { storage } : {}),
    getTracker: (req) => {
      const request = req as Request;
      const user = request.user;
      const userId =
        user &&
        typeof user === 'object' &&
        'sub' in user &&
        typeof user.sub === 'string'
          ? user.sub
          : undefined;
      if (userId) return `user:${userId}`;
      return request.ip ?? request.socket?.remoteAddress ?? 'unknown';
    },
    throttlers: [
      named('default', throttleEnv.global.ttl, throttleEnv.global.limit, false),
      named(
        'publicRead',
        throttleEnv.publicRead.ttl,
        throttleEnv.publicRead.limit,
      ),
      named('openData', throttleEnv.openData.ttl, throttleEnv.openData.limit),
      named('health', throttleEnv.health.ttl, throttleEnv.health.limit),
      named('reports', throttleEnv.reports.ttl, throttleEnv.reports.limit),
      named(
        'classifications',
        throttleEnv.classifications.ttl,
        throttleEnv.classifications.limit,
      ),
      named('auth', throttleEnv.auth.ttl, throttleEnv.auth.limit),
      named(
        'passwordReset',
        throttleEnv.passwordReset.ttl,
        throttleEnv.passwordReset.limit,
      ),
      named(
        'recyclerApply',
        throttleEnv.recyclerApply.ttl,
        throttleEnv.recyclerApply.limit,
      ),
    ],
  };
}
