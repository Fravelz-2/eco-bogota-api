const INSECURE_JWT_SECRETS = new Set([
  'dev-secret',
  'change-me-in-production',
  '',
]);

export function assertProductionSecurityEnv(): void {
  const isProd = process.env.NODE_ENV === 'production';

  const jwtSecret = process.env.JWT_SECRET?.trim() ?? '';
  if (isProd && INSECURE_JWT_SECRETS.has(jwtSecret)) {
    console.error(
      '[eco-bogota-api] ERROR: JWT_SECRET must be set to a strong value in production.',
    );
    process.exit(1);
  }

  if (isProd && !process.env.CORS_ORIGIN?.trim()) {
    console.error(
      '[eco-bogota-api] ERROR: CORS_ORIGIN must be set in production (comma-separated origins).',
    );
    process.exit(1);
  }
}

export function resolveJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is required in production');
  }
  return 'dev-secret';
}

export function resolveCorsOrigins(): string[] | true {
  const raw = process.env.CORS_ORIGIN?.trim();
  if (raw) return raw.split(',').map((o) => o.trim());
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CORS_ORIGIN is required in production');
  }
  return true;
}
