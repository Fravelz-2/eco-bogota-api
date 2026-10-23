export type BboxParts = {
  south: number;
  west: number;
  north: number;
  east: number;
};

/** Parse `south,west,north,east` → parts or null if invalid. */
export function parseBbox(raw?: string): BboxParts | null {
  if (!raw?.trim()) return null;
  const parts = raw.split(',').map((p) => Number(p.trim()));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return null;
  const [south, west, north, east] = parts;
  if (south > north || west > east) return null;
  return { south, west, north, east };
}
