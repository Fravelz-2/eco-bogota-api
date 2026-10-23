import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, unknown>): Promise<string> {
    const userId = (req.user as { sub?: string } | undefined)?.sub;
    if (userId) return Promise.resolve(`user:${userId}`);
    const ip = req.ip as string | undefined;
    const remote = (req.socket as { remoteAddress?: string } | undefined)
      ?.remoteAddress;
    return Promise.resolve(ip ?? remote ?? 'unknown');
  }
}
