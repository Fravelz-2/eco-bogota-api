import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { createPrismaClient } from '../src/prisma/create-prisma-client';
import { seedDemoData } from './seed-demo';

const prisma = createPrismaClient();

async function main() {
  const seedPassword = process.env.SEED_ADMIN_PASSWORD ?? 'admin123-dev-only';
  const adminPassword = await bcrypt.hash(seedPassword, 10);
  await prisma.user.upsert({
    where: { email: 'admin@ecobogota.gov.co' },
    update: {},
    create: {
      email: 'admin@ecobogota.gov.co',
      password: adminPassword,
      name: 'Administrador EcoBogotá',
      role: UserRole.ADMIN,
    },
  });

  if (process.env.SEED_DEMO === 'true') {
    await seedDemoData(prisma);
    console.log('Seed completed (admin + demo data)');
  } else {
    console.log(
      'Seed completed (admin only). Set SEED_DEMO=true for local demo data.',
    );
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
