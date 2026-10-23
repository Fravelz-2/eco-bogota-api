function parsePositiveInt(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

export const throttleEnv = {
  global: {
    ttl: parsePositiveInt(process.env.THROTTLE_GLOBAL_TTL_MS, 60_000),
    limit: parsePositiveInt(process.env.THROTTLE_GLOBAL_LIMIT, 100),
  },
  publicRead: {
    ttl: parsePositiveInt(process.env.THROTTLE_PUBLIC_READ_TTL_MS, 60_000),
    limit: parsePositiveInt(process.env.THROTTLE_PUBLIC_READ_LIMIT, 40),
  },
  openData: {
    ttl: parsePositiveInt(process.env.THROTTLE_OPEN_DATA_TTL_MS, 60_000),
    limit: parsePositiveInt(process.env.THROTTLE_OPEN_DATA_LIMIT, 10),
  },
  health: {
    ttl: parsePositiveInt(process.env.THROTTLE_HEALTH_TTL_MS, 60_000),
    limit: parsePositiveInt(process.env.THROTTLE_HEALTH_LIMIT, 120),
  },
  reports: {
    ttl: parsePositiveInt(process.env.THROTTLE_REPORTS_TTL_MS, 60_000),
    limit: parsePositiveInt(process.env.THROTTLE_REPORTS_LIMIT, 10),
  },
  classifications: {
    ttl: parsePositiveInt(process.env.THROTTLE_CLASSIFICATIONS_TTL_MS, 60_000),
    limit: parsePositiveInt(process.env.THROTTLE_CLASSIFICATIONS_LIMIT, 20),
  },
  auth: {
    ttl: parsePositiveInt(process.env.THROTTLE_AUTH_TTL_MS, 60_000),
    limit: parsePositiveInt(process.env.THROTTLE_AUTH_LIMIT, 10),
  },
  passwordReset: {
    ttl: parsePositiveInt(process.env.THROTTLE_PASSWORD_RESET_TTL_MS, 60_000),
    limit: parsePositiveInt(process.env.THROTTLE_PASSWORD_RESET_LIMIT, 5),
  },
  recyclerApply: {
    ttl: parsePositiveInt(process.env.THROTTLE_RECYCLER_APPLY_TTL_MS, 60_000),
    limit: parsePositiveInt(process.env.THROTTLE_RECYCLER_APPLY_LIMIT, 3),
  },
} as const;

/** Max rows returned by open-data CSV export (anti-scraping). */
export const OPEN_DATA_MAX_CSV_ROWS = parsePositiveInt(
  process.env.OPEN_DATA_MAX_CSV_ROWS,
  500,
);

/** Max page size for open-data JSON endpoints. */
export const OPEN_DATA_MAX_PAGE_LIMIT = parsePositiveInt(
  process.env.OPEN_DATA_MAX_PAGE_LIMIT,
  200,
);
