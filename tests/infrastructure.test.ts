import { describe, expect, it } from 'vitest';
import { initialSessionSecretEnvironment, infrastructureStatus } from '../scripts/lib/infrastructure.mjs';

const secret = 'a'.repeat(64);
describe('Private infrastructure provisioning and preflight', () => {
  it('initializes only a missing secret and preserves line endings, credentials and disabled gates', () => {
    const original = "DEMO_MODE=true\r\nSESSION_SECRET=''\r\nRESEND_API_KEY=fake-private-value\r\nPRODUCTION_WRITES_ENABLED=false\r\n";
    const result = initialSessionSecretEnvironment(original, secret);
    expect(result.created).toBe(true); expect(result.content).toBe(original.replace("SESSION_SECRET=''", `SESSION_SECRET=${secret}`));
    expect(initialSessionSecretEnvironment(result.content, 'b'.repeat(64))).toEqual({ content: result.content, created: false });
  });
  it('refuses duplicate or weak existing credentials instead of replacing them', () => {
    expect(() => initialSessionSecretEnvironment('SESSION_SECRET=\nSESSION_SECRET=\n', secret)).toThrow('DUPLICATE_CONFIGURATION');
    expect(() => initialSessionSecretEnvironment('SESSION_SECRET=old-short-value\n', secret)).toThrow('EXISTING_SECRET_WEAK');
    expect(() => initialSessionSecretEnvironment('', 'not-random-enough')).toThrow('INVALID_INITIAL_SECRET');
  });
  it('reports configuration blockers without leaking any supplied values or treating configuration as homologation', () => {
    const report = infrastructureStatus({ SESSION_SECRET: secret, REDIS_REST_URL: 'https://private-redis.example.test', REDIS_REST_TOKEN: 'private-bearer-value', APP_ORIGIN: 'https://private-school.example.test', AUTHORIZED_TEACHER_EMAILS: 'private-address@example.test', DEMO_MODE: 'true' });
    const serialized = JSON.stringify(report);
    for (const value of [secret, 'private-redis', 'private-bearer-value', 'private-school', 'private-address']) expect(serialized).not.toContain(value);
    expect(report).toMatchObject({ configurationReady: false, demoActive: true, liveRedisVerified: false, distributedRecoveryApproved: false, networkCalls: 0 });
    expect(report.blockers).not.toContain('SESSION_SECRET');
  });
  it.each(['https://school.example.test/', 'https://school.example.test/path', 'http://school.example.test', 'https://school.example.test?token=private'])('rejects a non-canonical HTTPS origin: %s', origin => {
    expect(infrastructureStatus({ APP_ORIGIN: origin }).checks.APP_ORIGIN).toBe('invalid');
  });
  it('rejects a Redis URL containing credentials or query parameters', () => {
    for (const url of ['http://redis.example.test', 'https://user:secret@redis.example.test', 'https://redis.example.test?token=secret']) expect(infrastructureStatus({ REDIS_REST_URL: url }).checks.REDIS_REST_URL).toBe('invalid');
  });
});
