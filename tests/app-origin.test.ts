import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { configuredAppOrigin } from '@/lib/app-origin';
import { sameOrigin } from '@/lib/http';

const hostname = 'ptsc-preview-example.vercel.app';
const origin = `https://${hostname}`;
const preview = { APP_ORIGIN: 'https://ptsc.example.test', VERCEL: '1', VERCEL_ENV: 'preview', VERCEL_URL: hostname };
afterEach(() => vi.unstubAllEnvs());

describe('Canonical origin for protected Vercel previews', () => {
  it('uses only the exact deployment hostname in a real Vercel preview', () => {
    expect(configuredAppOrigin(preview)).toBe(origin);
  });
  it.each([
    { ...preview, VERCEL_ENV: 'production' },
    { ...preview, VERCEL_ENV: 'development' },
    { ...preview, VERCEL: undefined },
  ])('preserves APP_ORIGIN outside Vercel Preview', env => {
    expect(configuredAppOrigin(env)).toBe('https://ptsc.example.test');
  });
  it.each([undefined, '', 'https://ptsc.vercel.app', 'ptsc.vercel.app/path', 'ptsc.vercel.app?x=1', 'ptsc.vercel.app#x', 'ptsc.vercel.app@attacker.test', 'ptsc.vercel.app.attacker.test', 'ptsc.vercel.app:443'])('fails closed for invalid platform hostname: %s', value => {
    expect(() => configuredAppOrigin({ ...preview, VERCEL_URL: value })).toThrow(expect.objectContaining({ code: 'CONFIGURATION' }));
  });
  it('keeps the existing local-development fallback available', () => {
    expect(configuredAppOrigin({})).toBeUndefined();
  });
  it('accepts a same-site request only from the exact protected preview', () => {
    for (const [key, value] of Object.entries(preview)) vi.stubEnv(key, value);
    const request = new NextRequest(`${origin}/api/auth/staff-login`, { headers: { origin, host: hostname, 'sec-fetch-site': 'same-origin' } });
    expect(() => sameOrigin(request)).not.toThrow();
  });
  it.each([
    ['https://another-preview.vercel.app', 'another-preview.vercel.app', 'same-origin'],
    ['https://ptsc.example.test', 'ptsc.example.test', 'same-origin'],
    ['https://attacker.test', 'attacker.test', 'same-origin'],
    [origin, hostname, 'cross-site'],
  ])('rejects other origins, forged Host and cross-site requests: %s', (requestOrigin, host, site) => {
    for (const [key, value] of Object.entries(preview)) vi.stubEnv(key, value);
    const request = new NextRequest(`${origin}/api/auth/staff-login`, { headers: { origin: requestOrigin, host, 'sec-fetch-site': site } });
    expect(() => sameOrigin(request)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }));
  });
});
