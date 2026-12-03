import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { localEnvironment } from '../scripts/lib/local-environment.mjs';

describe('Portable development environment is isolated from live credentials', () => {
  it('scrubs credentials from every env file and inherited provider/GitHub auth before starting children', () => {
    const root = mkdtempSync(join(tmpdir(), 'ptsc-local-'));
    try {
      writeFileSync(join(root, '.env.local'), 'MONDAY_API_TOKEN=fictitious-source-token\nCUSTOM_PROVIDER_KEY="fictitious-quoted-key"\nSESSION_SECRET=fictitious-secret\n');
      writeFileSync(join(root, '.env.production'), 'OTHER_CONNECTION=fictitious-connection\n');
      const original = { MONDAY_API_TOKEN: 'fictitious-inherited', CUSTOM_PROVIDER_KEY: 'fictitious-key', GITHUB_TOKEN: 'fictitious-github', GH_TOKEN: 'fictitious-gh', RESEND_API_KEY: 'fictitious-mail', STAFF_ADMIN_PASSWORD_HASH: 'fictitious-hash', GOOGLE_REFRESH_TOKEN: 'fictitious-oauth', NODE_OPTIONS: '--inspect', NODE_ENV: 'production', VERCEL: '1', Path: 'previous-path', UNRELATED: 'retained' };
      const env = localEnvironment(root, original, process.execPath);
      for (const key of ['MONDAY_API_TOKEN', 'CUSTOM_PROVIDER_KEY', 'OTHER_CONNECTION', 'GITHUB_TOKEN', 'GH_TOKEN', 'RESEND_API_KEY', 'STAFF_ADMIN_PASSWORD_HASH', 'GOOGLE_REFRESH_TOKEN']) expect(env[key]).toBe('');
      for (const key of ['NODE_OPTIONS', 'NODE_ENV', 'VERCEL', 'Path']) expect(env[key]).toBeUndefined();
      expect(env.UNRELATED).toBe('retained'); expect(env.PATH).toContain('previous-path');
      expect(env).toMatchObject({ DEMO_MODE: 'true', PRODUCTION_WRITES_ENABLED: 'false', POSTGRES_COORDINATION_APPROVED: 'false', REDIS_COORDINATION_APPROVED: 'false', APP_ORIGIN: 'http://127.0.0.1:3000', WHATSAPP_TRANSPORT: 'unconfigured' });
      expect(env.SESSION_SECRET).toMatch(/^[a-f0-9]{96}$/);
      expect(original.MONDAY_API_TOKEN).toBe('fictitious-inherited'); expect(original.NODE_ENV).toBe('production');
      expect(localEnvironment(root, original, process.execPath).SESSION_SECRET).not.toBe(env.SESSION_SECRET);
    } finally {
      if (dirname(resolve(root)) !== resolve(tmpdir()) || !basename(root).startsWith('ptsc-local-')) throw new Error('Unexpected temporary directory');
      rmSync(root, { recursive: true, force: true });
    }
  });
  it('fails closed when an env path cannot be read instead of starting with inherited live values', () => {
    expect(() => localEnvironment(join(tmpdir(), 'ptsc-nonexistent-environment-directory'), { RESEND_API_KEY: 'fictitious' }, process.execPath)).toThrow();
  });
});
