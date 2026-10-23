process.env.NODE_ENV = 'production';

console.log('[eco-bogota-api] start-prod.js — production bootstrap');

const { execSync } = require('child_process');
const { logDatabaseTarget, resolveDatabaseUrl } = require('../dist/src/config/database-url');

const databaseUrl = resolveDatabaseUrl();
process.env.DATABASE_URL = databaseUrl;
logDatabaseTarget(databaseUrl);

const MIGRATE_MAX_ATTEMPTS = Number(process.env.MIGRATE_MAX_ATTEMPTS ?? 30);
const MIGRATE_RETRY_DELAY_MS = Number(process.env.MIGRATE_RETRY_DELAY_MS ?? 2000);

function sleep(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    // busy-wait for simple sync retry in bootstrap script
  }
}

let migrateDeployed = false;
for (let attempt = 1; attempt <= MIGRATE_MAX_ATTEMPTS; attempt++) {
  try {
    execSync('pnpm exec prisma migrate deploy', {
      stdio: 'inherit',
      env: process.env,
    });
    migrateDeployed = true;
    break;
  } catch (error) {
    if (attempt === MIGRATE_MAX_ATTEMPTS) {
      console.error(
        '[eco-bogota-api] WARN: migrate deploy failed after all retries; starting API anyway.',
      );
      console.error(error);
    } else {
      console.warn(
        `[eco-bogota-api] migrate deploy attempt ${attempt}/${MIGRATE_MAX_ATTEMPTS} failed; retrying in ${MIGRATE_RETRY_DELAY_MS}ms`,
      );
      sleep(MIGRATE_RETRY_DELAY_MS);
    }
  }
}

if (migrateDeployed) {
  console.log('[eco-bogota-api] prisma migrate deploy OK');
}

execSync('node dist/src/main', { stdio: 'inherit', env: process.env });
