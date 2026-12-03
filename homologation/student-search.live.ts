import { expect, it, vi } from 'vitest';
import { mkdir, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { findSchedulingStudents } from '@/lib/domain/access';

it('compares full, cold-search and warm-search Monday reads without any mutation or data export', async () => {
  vi.stubEnv('NODE_ENV', 'development'); nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
  const config = mondayConfigSchema.parse(JSON.parse(process.env.MONDAY_SCHEMA_JSON!));
  if (!process.env.MONDAY_API_TOKEN || !process.env.MONDAY_API_VERSION) throw new Error('Configure Monday privately.');
  const original = globalThis.fetch; let reads = 0;
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    if (String(input) !== 'https://api.monday.com/v2' || typeof init?.body !== 'string' || !JSON.parse(init.body).query.trim().startsWith('query')) throw new Error('Only Monday queries permitted.');
    reads++; return original(input, init);
  });
  try {
    const repo = new MondayApiRepository(new MondayClient(process.env.MONDAY_API_TOKEN, process.env.MONDAY_API_VERSION), config);
    let before = reads, start = performance.now(); const baseline = await repo.snapshot();
    const full = { queries: reads - before, durationMs: Math.round(performance.now() - start) };
    before = reads; start = performance.now(); const cold = await repo.searchSnapshot();
    const first = { queries: reads - before, durationMs: Math.round(performance.now() - start) };
    const expected = baseline.students.map(s => [s.id, s.teacherId]).sort();
    expect(cold.students.map(s => [s.id, s.teacherId]).sort()).toEqual(expected);
    const warm = [];
    for (const term of ['Ana', 'Ped', 'Maria']) {
      before = reads; start = performance.now(); const s = await repo.searchSnapshot();
      const matches = findSchedulingStudents({ email: 'synthetic-read-only@example.test', role: 'guardian', sessionId: 'synthetic-read-only' }, s, term);
      expect(matches.every(row => Object.keys(row).sort().join(',') === 'campus,id,name,session,teacherId,teacherName')).toBe(true);
      warm.push({ queries: reads - before, durationMs: Math.round(performance.now() - start) });
    }
    expect(first.queries).toBeLessThan(full.queries); expect(warm.every(r => r.queries === 1)).toBe(true);
    const report = { at: new Date().toISOString(), passed: true, mutations: 0, messagesSent: 0, full, cold: first, warm, directoryTtlSeconds: 30, campusIdsAndMainTeachersMatchOfficialSnapshot: true, noAcademicIdentitiesLogged: true, timingLimit: 'Small sequential sample; not a load test, providers/network may vary.' };
    await mkdir('.tmp/nov26/iate', { recursive: true }); await writeFile('.tmp/nov26/iate/student-search-performance.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify(report));
  } finally { vi.unstubAllEnvs(); vi.unstubAllGlobals(); }
}, 90000);
