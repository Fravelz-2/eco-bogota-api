function isLocalhostUrl(url: string): boolean {
  return /localhost|127\.0\.0\.1/.test(url);
}

function isDeployedEnvironment(): boolean {
  return Boolean(
    process.env.RAILWAY_ENVIRONMENT?.trim() ||
    process.env.RAILWAY_SERVICE_NAME?.trim() ||
    process.env.RAILWAY_PROJECT_ID?.trim(),
  );
}

function allowsLocalhostDatabase(): boolean {
  if (isDeployedEnvironment()) return false;
  if (process.env.ALLOW_LOCALHOST_DB === 'true') return true;
  return process.env.NODE_ENV === 'development';
}

function buildFromPgEnv(): string | null {
  const pgHost =
    process.env.PGHOST?.trim() ?? process.env.POSTGRES_HOST?.trim();
  if (!pgHost) return null;

  const user =
    process.env.PGUSER?.trim() ??
    process.env.POSTGRES_USER?.trim() ??
    'postgres';
  const password =
    process.env.PGPASSWORD ?? process.env.POSTGRES_PASSWORD ?? '';
  const port =
    process.env.PGPORT?.trim() ?? process.env.POSTGRES_PORT?.trim() ?? '5432';
  const database =
    process.env.PGDATABASE?.trim() ??
    process.env.POSTGRES_DB?.trim() ??
    'railway';
  const auth = password
    ? `${encodeURIComponent(user)}:${encodeURIComponent(password)}`
    : encodeURIComponent(user);

  return `postgresql://${auth}@${pgHost}:${port}/${database}`;
}

const RAILWAY_SETUP_HINT =
  'En Railway: eco-bogota-api → Variables → elimina DATABASE_URL con localhost → Add variable reference → Postgres → DATABASE_URL.';

export function resolveDatabaseUrl(): string {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.DATABASE_PRIVATE_URL,
    process.env.DATABASE_PUBLIC_URL,
    process.env.POSTGRES_URL,
  ].filter((value): value is string => Boolean(value?.trim()));

  for (const url of candidates) {
    if (!isLocalhostUrl(url)) return url;
  }

  const fromPg = buildFromPgEnv();
  if (fromPg) return fromPg;

  if (allowsLocalhostDatabase() && candidates[0]) {
    return candidates[0];
  }

  if (candidates.some(isLocalhostUrl)) {
    throw new Error(`DATABASE_URL apunta a localhost. ${RAILWAY_SETUP_HINT}`);
  }

  throw new Error(`DATABASE_URL no está configurada. ${RAILWAY_SETUP_HINT}`);
}

export function logDatabaseTarget(url: string): void {
  try {
    const parsed = new URL(url.replace(/^postgresql:/, 'http:'));
    console.log(
      `[eco-bogota-api] Database target: ${parsed.hostname}:${parsed.port || '5432'}/${parsed.pathname.slice(1)}`,
    );
  } catch {
    console.log('[eco-bogota-api] Database URL configured');
  }
}
