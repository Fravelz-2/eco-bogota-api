import { logDatabaseTarget, resolveDatabaseUrl } from './config/database-url';
import { assertProductionSecurityEnv } from './config/security-env';

if (process.env.NODE_ENV !== 'development') {
  process.env.NODE_ENV = 'production';
}

console.log(
  `[eco-bogota-api] Boot ${process.env.npm_package_version ?? '0.0.0'} | ` +
    `node=${process.version} | env=${process.env.NODE_ENV} | ` +
    `railway=${process.env.RAILWAY_ENVIRONMENT ?? 'no'} | ` +
    `commit=${process.env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local'}`,
);

assertProductionSecurityEnv();

const databaseUrl = resolveDatabaseUrl();
process.env.DATABASE_URL = databaseUrl;
logDatabaseTarget(databaseUrl);

if (process.env.RAILWAY_ENVIRONMENT && !process.argv[1]?.includes('dist/')) {
  console.error(
    '[eco-bogota-api] ERROR: arrancando desde TypeScript en Railway. ' +
      'Settings → Deploy → Start Command: node scripts/start-prod.js',
  );
  process.exit(1);
}
