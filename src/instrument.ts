import * as Sentry from '@sentry/nestjs';

/**
 * Must load before other app modules (see main.ts).
 * No DSN → disabled no-op (safe for local/CI).
 */
const dsn = process.env.SENTRY_DSN;

Sentry.init({
  dsn: dsn || undefined,
  enabled: Boolean(dsn),
  environment:
    process.env.RAILWAY_ENVIRONMENT ?? process.env.NODE_ENV ?? 'development',
  tracesSampleRate: 0.05,
});
