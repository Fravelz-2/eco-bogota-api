import { resolveDatabaseUrl } from './database-url';

describe('resolveDatabaseUrl', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    delete process.env.DATABASE_URL;
    delete process.env.DATABASE_PRIVATE_URL;
    delete process.env.DATABASE_PUBLIC_URL;
    delete process.env.POSTGRES_URL;
    delete process.env.PGHOST;
    delete process.env.PGUSER;
    delete process.env.PGPASSWORD;
    delete process.env.PGPORT;
    delete process.env.PGDATABASE;
    delete process.env.RAILWAY_ENVIRONMENT;
    delete process.env.RAILWAY_SERVICE_NAME;
    delete process.env.RAILWAY_PROJECT_ID;
    delete process.env.ALLOW_LOCALHOST_DB;
    delete process.env.NODE_ENV;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('prefers non-localhost DATABASE_URL', () => {
    process.env.DATABASE_URL =
      'postgresql://user:pass@postgres.railway.internal:5432/railway';
    expect(resolveDatabaseUrl()).toContain('postgres.railway.internal');
  });

  it('builds URL from PGHOST when DATABASE_URL is localhost on Railway', () => {
    process.env.RAILWAY_ENVIRONMENT = 'production';
    process.env.DATABASE_URL =
      'postgresql://ecobogota:ecobogota@localhost:5432/ecobogota';
    process.env.PGHOST = 'postgres.railway.internal';
    process.env.PGUSER = 'postgres';
    process.env.PGPASSWORD = 'secret';
    process.env.PGDATABASE = 'railway';

    expect(resolveDatabaseUrl()).toBe(
      'postgresql://postgres:secret@postgres.railway.internal:5432/railway',
    );
  });

  it('rejects localhost DATABASE_URL on Railway without PGHOST', () => {
    process.env.RAILWAY_ENVIRONMENT = 'production';
    process.env.DATABASE_URL =
      'postgresql://ecobogota:ecobogota@localhost:5432/ecobogota';

    expect(() => resolveDatabaseUrl()).toThrow(/localhost/);
  });

  it('allows localhost in development', () => {
    process.env.NODE_ENV = 'development';
    process.env.DATABASE_URL =
      'postgresql://ecobogota:ecobogota@localhost:5432/ecobogota';

    expect(resolveDatabaseUrl()).toContain('localhost:5432');
  });
});
