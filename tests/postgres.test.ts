import { describe, expect, it, vi } from 'vitest';
import { DomainError, UncertainWriteError } from '@/lib/domain/model';
import { NeonCoordinationDatabase, PostgresLockProvider, PostgresStore, type CoordinationDatabase } from '@/lib/integrations/postgres';
import { infrastructureStatus } from '../scripts/lib/infrastructure.mjs';

function database(acquired = true) {
  const query = vi.fn().mockResolvedValue([{ acquired }]);
  return { database: { query } as CoordinationDatabase, query };
}
describe('Transactional coordination boundary', () => {
  it('never enters a conflicting writer', async () => {
    const db = database(false), work = vi.fn();
    await expect(new PostgresLockProvider(db.database).run(['student:a'], work)).rejects.toMatchObject({ code: 'BUSY' });
    expect(work).not.toHaveBeenCalled(); expect(db.query).toHaveBeenCalledTimes(1);
  });
  it('retains non-expiring locks after an uncertain external write', async () => {
    const db = database();
    await expect(new PostgresLockProvider(db.database).run(['teacher:a'], async () => { throw new UncertainWriteError(); })).rejects.toBeInstanceOf(UncertainWriteError);
    expect(db.query).toHaveBeenCalledTimes(1);
  });
  it('releases only the acquired owner after a definitive validation failure', async () => {
    const db = database();
    await expect(new PostgresLockProvider(db.database).run(['teacher:b', 'student:a', 'teacher:b'], async () => { throw new DomainError('VALIDATION', 422); })).rejects.toMatchObject({ code: 'VALIDATION' });
    expect(db.query).toHaveBeenCalledTimes(2);
    expect(db.query.mock.calls[0][1][0]).toEqual(['ptsc:lock:student:a', 'ptsc:lock:teacher:b']);
    expect(db.query.mock.calls[1][1]).toEqual(db.query.mock.calls[0][1]);
    expect(db.query.mock.calls[1][0]).toContain('token = $2');
  });
  it('does not run work after acquisition acknowledgement is lost', async () => {
    const db = database(), work = vi.fn(); db.query.mockRejectedValue(new DomainError('TRANSIENT_UNAVAILABLE', 503));
    await expect(new PostgresLockProvider(db.database).run(['teacher:a'], work)).rejects.toMatchObject({ code: 'TRANSIENT_UNAVAILABLE' });
    expect(work).not.toHaveBeenCalled(); expect(db.query).toHaveBeenCalledTimes(1);
  });
  it('refuses arbitrary Lua and invalid transient expiration without accessing the database', async () => {
    const db = database(), store = new PostgresStore(db.database);
    await expect(store.eval()).rejects.toMatchObject({ code: 'COORDINATION_BACKEND' });
    for (const ttl of [0, -1, 1.5, 86401]) await expect(store.set('synthetic', {}, ttl)).rejects.toMatchObject({ code: 'CONFIGURATION' });
    expect(db.query).not.toHaveBeenCalled();
  });
  it.each(['postgres://user:private@malicious.example.test/db?sslmode=require', 'postgres://user:private@ep-test.neon.tech/db?sslmode=disable', 'https://ep-test.neon.tech'])('rejects an unapproved database transport', url => {
    expect(() => new NeonCoordinationDatabase(url)).toThrow('CONFIGURATION');
  });
  it('reports the selected database without publishing connection credentials or approving gates', () => {
    const result = infrastructureStatus({ COORDINATION_BACKEND: 'postgres', PTSC_COORD_DATABASE_URL: 'postgresql://user:private@ep-test.neon.tech/db?sslmode=require', SESSION_SECRET: 'x'.repeat(64) });
    expect(result.coordinationBackend).toBe('postgres'); expect(result.checks.PTSC_COORD_DATABASE_URL).toBe('valid_primary_tls');
    expect(result.blockers).not.toContain('REDIS_REST_URL'); expect(result.blockers).not.toContain('REDIS_REST_TOKEN');
    expect(result.postgresCoordinationApproved).toBe(false); expect(result.productionWritesEnabled).toBe(false);
    expect(JSON.stringify(result)).not.toContain('private'); expect(JSON.stringify(result)).not.toContain('ep-test');
  });
});
