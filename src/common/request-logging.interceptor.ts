import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, catchError, throwError } from 'rxjs';
import { RequestWithId } from './request-id.middleware';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<RequestWithId>();
    const requestId = req.requestId ?? 'unknown';

    return next.handle().pipe(
      catchError((error: unknown) => {
        const message =
          error instanceof Error ? error.message : 'Unhandled error';
        const stack = error instanceof Error ? error.stack : undefined;
        this.logger.error(
          `[requestId=${requestId}] ${req.method} ${req.url} — ${message}`,
          stack,
        );
        return throwError(() => error);
      }),
    );
  }
}
