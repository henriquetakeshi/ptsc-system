import { afterEach, describe, expect, it, vi } from 'vitest';
import { runtime } from '@/lib/runtime';
function reset() { delete (globalThis as unknown as { ptscRuntime?: unknown }).ptscRuntime; }
afterEach(() => { reset(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe('Production is fail closed', () => {
  it('forbids public production demo', async () => {
    reset(); vi.stubEnv('NODE_ENV', 'production'); vi.stubEnv('DEMO_MODE', 'true');
    await expect(runtime()).rejects.toMatchObject({ code: 'DEMO_PRODUCTION_BLOCKED' });
  });
  it('missing configuration never falls back to fixture data', async () => {
    reset(); vi.stubEnv('NODE_ENV', 'production'); vi.stubEnv('DEMO_MODE', 'false'); vi.stubEnv('MONDAY_API_TOKEN', '');
    const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher);
    await expect(runtime()).rejects.toMatchObject({ code: 'CONFIGURATION' }); expect(fetcher).not.toHaveBeenCalled();
  });
});
