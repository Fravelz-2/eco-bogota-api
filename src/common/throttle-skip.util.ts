import { ExecutionContext } from '@nestjs/common';

const THROTTLER_LIMIT_PREFIX = 'THROTTLER:LIMIT';
const THROTTLER_TTL_PREFIX = 'THROTTLER:TTL';

function hasThrottlerMetadata(
  context: ExecutionContext,
  name: string,
): boolean {
  const handler = context.getHandler();
  const classRef = context.getClass();
  const limit: unknown =
    Reflect.getMetadata(THROTTLER_LIMIT_PREFIX + name, handler) ??
    Reflect.getMetadata(THROTTLER_LIMIT_PREFIX + name, classRef);
  const ttl: unknown =
    Reflect.getMetadata(THROTTLER_TTL_PREFIX + name, handler) ??
    Reflect.getMetadata(THROTTLER_TTL_PREFIX + name, classRef);
  return limit !== undefined || ttl !== undefined;
}

/** Named throttlers only apply when @Throttle decorates the route or controller. */
export function skipThrottlerUnlessDecorated(name: string) {
  return (context: ExecutionContext) => !hasThrottlerMetadata(context, name);
}
