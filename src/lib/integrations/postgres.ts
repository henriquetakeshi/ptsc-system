import 'server-only';
import { neon } from '@neondatabase/serverless';
import { randomUUID } from 'node:crypto';
import { DomainError, UncertainWriteError, type ReservationLockProvider } from '../domain/model';
import type { OtpRecord, OtpSendPermit, TransientStore } from '../auth/store';
import { OTP_POLICY } from '../auth/policy';

export interface CoordinationDatabase {
  query<T extends Record<string, unknown>>(statement: string, parameters: unknown[]): Promise<T[]>;
}

export class NeonCoordinationDatabase implements CoordinationDatabase {
  private sql: ReturnType<typeof neon>;
  constructor(connectionString: string) {
    try {
      const url = new URL(connectionString);
      if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname.endsWith('.neon.tech') || url.hostname.includes('-ro.') || !['require', 'verify-full'].includes(url.searchParams.get('sslmode') ?? '')) throw new Error('Invalid primary connection');
      this.sql = neon(connectionString);
    } catch { throw new DomainError('CONFIGURATION', 503); }
  }
  async query<T extends Record<string, unknown>>(statement: string, parameters: unknown[]): Promise<T[]> {
    try { return await this.sql.query(statement, parameters, { fetchOptions: { signal: AbortSignal.timeout(12000) } }) as T[]; }
    catch { throw new DomainError('TRANSIENT_UNAVAILABLE', 503); }
  }
}

export class PostgresStore implements TransientStore {
  constructor(private database: CoordinationDatabase) {}
  private ttl(seconds: number) {
    if (!Number.isSafeInteger(seconds) || seconds < 1 || seconds > 86400) throw new DomainError('CONFIGURATION', 503);
    return seconds;
  }
  async get<T>(key: string): Promise<T | null> {
    const rows = await this.database.query<{ value: T }>('SELECT value FROM ptsc_coord.transient WHERE key = $1 AND expires_at > clock_timestamp()', [key]);
    return rows[0]?.value ?? null;
  }
  async set(key: string, value: unknown, ttl: number, nx = false) {
    const rows = await this.database.query<{ key: string }>(`INSERT INTO ptsc_coord.transient (key, value, expires_at) VALUES ($1, $2::jsonb, clock_timestamp() + $3 * interval '1 second') ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, expires_at = EXCLUDED.expires_at WHERE NOT $4::boolean OR transient.expires_at <= clock_timestamp() RETURNING key`, [key, JSON.stringify(value), this.ttl(ttl), nx]);
    return rows.length === 1;
  }
  async delete(key: string) { await this.database.query('DELETE FROM ptsc_coord.transient WHERE key = $1', [key]); }
  async increment(key: string, ttl: number) {
    const rows = await this.database.query<{ value: number }>(`INSERT INTO ptsc_coord.transient (key, value, expires_at) VALUES ($1, '1'::jsonb, clock_timestamp() + $2 * interval '1 second') ON CONFLICT (key) DO UPDATE SET value = CASE WHEN transient.expires_at <= clock_timestamp() THEN '1'::jsonb ELSE to_jsonb((transient.value #>> '{}')::bigint + 1) END, expires_at = CASE WHEN transient.expires_at <= clock_timestamp() THEN EXCLUDED.expires_at ELSE transient.expires_at END RETURNING value`, [key, this.ttl(ttl)]);
    if (!rows.length) throw new DomainError('TRANSIENT_UNAVAILABLE', 503);
    return Number(rows[0].value);
  }
  async claimOtp(key: string, digest: string, now: number): Promise<OtpRecord | null> {
    const rows = await this.database.query<{ value: OtpRecord | null }>('SELECT ptsc_coord.claim_otp($1, $2, $3::bigint, $4::integer) AS value', [key, digest, now, OTP_POLICY.maxAttempts]);
    return rows[0]?.value ?? null;
  }
  async reserveOtpSend(key: string, now: number): Promise<OtpSendPermit> {
    const rows = await this.database.query<{ value: OtpSendPermit }>('SELECT ptsc_coord.reserve_otp_send($1, $2::bigint, $3::bigint, $4::bigint, $5::integer) AS value', [key, now, OTP_POLICY.windowSeconds * 1000, OTP_POLICY.cooldownSeconds * 1000, OTP_POLICY.maxSends]);
    if (!rows[0]?.value) throw new DomainError('TRANSIENT_UNAVAILABLE', 503);
    return rows[0].value;
  }
  async eval<T>(): Promise<T> { throw new DomainError('COORDINATION_BACKEND', 503); }
}

/** Share the sender's quota between instances; stay below the documented default of ten requests/second. */
export class PostgresEmailRate {
  constructor(private database: CoordinationDatabase, private senderKey = 'ptsc:email-dispatch') {}
  wait = async () => {
    const deadline = Date.now() + 10000;
    do {
      const rows = await this.database.query<{ value: OtpSendPermit }>('SELECT ptsc_coord.reserve_otp_send($1, $2::bigint, $3::bigint, $4::bigint, $5::integer) AS value', [this.senderKey, Date.now(), 1000, 150, 8]);
      if (rows[0]?.value.allowed) return;
      const wait = Math.min(200, Math.max(50, (rows[0]?.value.retryAfter ?? 1) * 1000));
      await new Promise(resolve => setTimeout(resolve, wait));
    } while (Date.now() < deadline);
    throw new DomainError('EMAIL_RATE_LIMIT', 503);
  };
}

export class PostgresLockProvider implements ReservationLockProvider {
  constructor(private database: CoordinationDatabase) {}
  async run<T>(keys: string[], work: () => Promise<T>) {
    const resources = [...new Set(keys)].sort().map(key => `ptsc:lock:${key}`), token = randomUUID();
    if (!resources.length || resources.length > 64) throw new DomainError('CONFIGURATION', 503);
    const result = await this.database.query<{ acquired: boolean }>('SELECT ptsc_coord.acquire_locks($1::text[], $2) AS acquired', [resources, token]);
    if (!result[0]?.acquired) throw new DomainError('BUSY', 409);
    let uncertain = false;
    try { return await work(); }
    catch (error) { uncertain = error instanceof UncertainWriteError; throw error; }
    finally {
      // Persistent rows survive a lost connection or process crash. Never replace this with expiring leases.
      if (!uncertain) await this.database.query('DELETE FROM ptsc_coord.write_locks WHERE key = ANY($1::text[]) AND token = $2', [resources, token]);
    }
  }
}
