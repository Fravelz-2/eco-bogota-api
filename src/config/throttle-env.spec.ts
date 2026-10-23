import { throttleEnv } from './throttle-env';

describe('throttleEnv', () => {
  it('exposes positive limits for reports and classifications', () => {
    expect(throttleEnv.reports.limit).toBeGreaterThan(0);
    expect(throttleEnv.reports.ttl).toBeGreaterThan(0);
    expect(throttleEnv.classifications.limit).toBeGreaterThan(0);
    expect(throttleEnv.classifications.ttl).toBeGreaterThan(0);
    expect(throttleEnv.global.limit).toBeGreaterThan(0);
  });
});
