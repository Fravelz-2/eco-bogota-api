/**
 * Import recycler profiles from CSV.
 *
 * Usage: npx ts-node scripts/import-recyclers.ts path/to/recyclers.csv
 *
 * CSV: name,address,latitude,longitude,materials,schedule,phone,whatsapp,association
 */
import { RecyclerStatus } from '@prisma/client';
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
    console.error('Usage: npx ts-node scripts/import-recyclers.ts <file.csv>');
    process.exit(1);
  }

  const rows = parseCsv(readFileSync(file, 'utf-8'));
  let created = 0;

  for (const row of rows) {
    if (!row.name || !row.address) continue;
    const existing = await prisma.recyclerProfile.findFirst({
      where: { name: row.name, address: row.address },
    });
    if (existing) continue;

    await prisma.recyclerProfile.create({
      data: {
        name: row.name,
        address: row.address,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
        materials: (row.materials ?? '').split('|').filter(Boolean),
        schedule: row.schedule ?? 'Consultar',
        phone: row.phone || null,
        whatsapp: row.whatsapp || null,
        association: row.association || null,
        status: RecyclerStatus.VERIFIED,
        verifiedAt: new Date(),
      },
    });
    created++;
  }

  console.log(`Imported ${created} recyclers.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
