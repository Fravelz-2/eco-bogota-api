/**
 * Import recycling points from CSV (idempotent by slug).
 *
 * Usage: npx ts-node scripts/import-points.ts path/to/points.csv
 *
 * CSV columns: name,slug,address,latitude,longitude,hours,materials,category,source,verified_at,verified_by,last_review
 * verified_at / last_review: ISO date (YYYY-MM-DD). verified_by: texto libre (no persistido en DB aún).
 * materials: pipe-separated e.g. "Plástico|Papel|Vidrio"
 */
import { createPrismaClient } from '../src/prisma/create-prisma-client';
import { readFileSync } from 'fs';

const prisma = createPrismaClient();

function parseCsv(content: string): Record<string, string>[] {
  const lines = content.trim().split(/\r?\n/);
  const header = lines[0]!.split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values =
      line
        .match(/(".*?"|[^,]+)/g)
        ?.map((v) => v.replace(/^"|"$/g, '').trim()) ?? [];
    const row: Record<string, string> = {};
    header.forEach((key, i) => {
      row[key] = values[i] ?? '';
    });
    return row;
  });
}

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: npx ts-node scripts/import-points.ts <file.csv>');
    process.exit(1);
  }

  const rows = parseCsv(readFileSync(file, 'utf-8'));
  let upserted = 0;

  for (const row of rows) {
    if (!row.slug || !row.name) continue;
    await prisma.recyclingPoint.upsert({
      where: { slug: row.slug },
      create: {
        name: row.name,
        slug: row.slug,
        address: row.address,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
        hours: row.hours ?? 'Consultar',
        materials: (row.materials ?? '').split('|').filter(Boolean),
        category: row.category || 'general',
        source: row.source || null,
        verifiedAt: row.verified_at
          ? new Date(row.verified_at)
          : row.source
            ? new Date()
            : null,
      },
      update: {
        name: row.name,
        address: row.address,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
        hours: row.hours ?? 'Consultar',
        materials: (row.materials ?? '').split('|').filter(Boolean),
        category: row.category || 'general',
        source: row.source || null,
        verifiedAt: row.verified_at
          ? new Date(row.verified_at)
          : row.source
            ? new Date()
            : undefined,
      },
    });
    upserted++;
  }

  console.log(`Imported ${upserted} points.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
