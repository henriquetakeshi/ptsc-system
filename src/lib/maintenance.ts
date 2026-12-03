import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import { DomainError } from './domain/model';
import type { CoordinationDatabase } from './integrations/postgres';

export function authorizeMaintenance(authorization: string | null, secret: string | undefined) {
  if (!secret || secret.length < 32 || /[\r\n]/.test(secret)) throw new DomainError('CONFIGURATION', 503);
  const expected = Buffer.from('Bearer ' + secret), actual = Buffer.from(authorization ?? '');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new DomainError('UNAUTHENTICATED', 401);
}

/** Expiring state only. Persistent reservation locks are never touched. */
export async function pruneExpiredTransient(database: CoordinationDatabase, limit = 500, syntheticPrefix?: string) {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1000 || syntheticPrefix !== undefined && !/^ptsc:maintenance-probe:[a-f0-9-]+:$/.test(syntheticPrefix)) throw new DomainError('VALIDATION', 422);
  const rows = await database.query<{ removed: number }>(`WITH expired AS (
    SELECT key FROM ptsc_coord.transient
    WHERE expires_at <= clock_timestamp() AND ($2::text IS NULL OR starts_with(key, $2))
    ORDER BY expires_at, key LIMIT $1 FOR UPDATE SKIP LOCKED
  ), removed AS (
    DELETE FROM ptsc_coord.transient AS stored USING expired
    WHERE stored.key = expired.key AND stored.expires_at <= clock_timestamp() RETURNING 1
  ) SELECT count(*)::integer AS removed FROM removed`, [limit, syntheticPrefix ?? null]);
  const removed = rows[0]?.removed;
  if (!Number.isSafeInteger(removed) || removed < 0 || removed > limit) throw new DomainError('TRANSIENT_UNAVAILABLE', 503);
  return removed;
}
