function parsePositiveInt(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

export const quotaEnv = {
  classificationsDaily: parsePositiveInt(
    process.env.QUOTA_CLASSIFICATIONS_DAILY,
    50,
  ),
  reportsDaily: parsePositiveInt(process.env.QUOTA_REPORTS_DAILY, 20),
} as const;
