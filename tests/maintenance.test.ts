import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { authorizeMaintenance, pruneExpiredTransient } from '@/lib/maintenance';
import { GET } from '@/app/api/ops/maintenance/route';
afterEach(() => vi.unstubAllEnvs());
describe('Operational maintenance boundary', () => {
  it('requires the exact private bearer credential, never a browser session or missing configuration', () => {
    const secret = 'synthetic-maintenance-secret-'.repeat(2);
    expect(() => authorizeMaintenance(null, secret)).toThrow('UNAUTHENTICATED');
    expect(() => authorizeMaintenance('Bearer ' + secret + 'x', secret)).toThrow('UNAUTHENTICATED');
    expect(() => authorizeMaintenance('Bearer ' + secret, undefined)).toThrow('CONFIGURATION');
    expect(() => authorizeMaintenance('Bearer ' + secret, secret)).not.toThrow();
  });
  it('rejects an unauthorized HTTP call before reaching the database', async () => {
    vi.stubEnv('CRON_SECRET', 'synthetic-maintenance-secret-'.repeat(2));
    const result = await GET(new NextRequest('https://example.test/api/ops/maintenance'));
    expect(result.status).toBe(401); expect(await result.json()).toEqual({ error: 'UNAUTHENTICATED' });
    expect(result.headers.get('cache-control')).toContain('no-store');
  });
  it('bounds expiry cleanup and never targets persistent reservation locks', async () => {
    const query = vi.fn().mockResolvedValue([{ removed: 3 }]);
    expect(await pruneExpiredTransient({ query }, 10)).toBe(3);
    expect(query.mock.calls[0][0]).toContain('FOR UPDATE SKIP LOCKED');
    expect(query.mock.calls[0][0]).toContain('stored.expires_at <= clock_timestamp()');
    expect(query.mock.calls[0][0]).not.toContain('write_locks');
    expect(query.mock.calls[0][1]).toEqual([10, null]);
    for (const limit of [0, -1, 1001, 1.2]) await expect(pruneExpiredTransient({ query }, limit)).rejects.toMatchObject({ code: 'VALIDATION' });
    expect(query).toHaveBeenCalledTimes(1);
  });
  it('rejects an invalid cleanup count instead of claiming a healthy job', async () => {
    const query = vi.fn().mockResolvedValue([{ removed: 501 }]);
    await expect(pruneExpiredTransient({ query })).rejects.toMatchObject({ code: 'TRANSIENT_UNAVAILABLE' });
  });
});
