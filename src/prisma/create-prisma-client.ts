import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { resolveDatabaseUrl } from '../config/database-url';

export function createPrismaClient(): PrismaClient {
  const url = resolveDatabaseUrl();
  process.env.DATABASE_URL = url;
  const pool = new Pool({ connectionString: url });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}
