import { expect, it, vi } from 'vitest';
import { readFile, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { conflictsWithBreak } from '@/lib/domain/time';

it('confirms the teacher identity and exactly two additional slots using live Monday queries only', async () => {
  vi.stubEnv('NODE_ENV', 'development'); nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
  const config = mondayConfigSchema.parse(JSON.parse(await readFile('.tmp/nov27/emergency/schema.private.json', 'utf8')));
  const original = globalThis.fetch; let queries = 0;
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    if (String(input) !== 'https://api.monday.com/v2' || typeof init?.body !== 'string' || !JSON.parse(init.body).query.trim().startsWith('query')) throw new Error('Monday queries only');
    queries++; return original(input, init);
  });
  try {
    const repo = new MondayApiRepository(new MondayClient(process.env.MONDAY_API_TOKEN!, process.env.MONDAY_API_VERSION!), config);
    const snapshot = await repo.snapshot(), teacherId = '8437235413';
    expect(snapshot.teachers.find(t => t.id === teacherId)?.name).toContain('Ana Júlia');
    const additional = snapshot.slots.filter(s => s.consecutiveFamilyKey === 'ana-julia-2026-12-01-family');
    expect(additional).toHaveLength(2);
    expect(additional.map(s => [s.start, s.end, s.formats, s.inPersonCampus])).toEqual([
      ['2026-12-01T16:30:00.000Z', '2026-12-01T16:45:00.000Z', ['in_person'], 'Park Way'],
      ['2026-12-01T16:45:00.000Z', '2026-12-01T17:00:00.000Z', ['in_person'], 'Park Way']
    ]);
    const conflicts = snapshot.meetings.filter(m => m.status === 'active' && (m.participantTeacherIds ?? [m.teacherId]).includes(teacherId) && additional.some(s => conflictsWithBreak(m, s)));
    expect(conflicts).toHaveLength(0);
    const baseConfig = { ...config, availabilitySchedule: { ...config.availabilitySchedule, additionalInPersonSlots: undefined } };
    const regular = await new MondayApiRepository(new MondayClient(process.env.MONDAY_API_TOKEN!, process.env.MONDAY_API_VERSION!), baseConfig).slots();
    expect(snapshot.slots.filter(s => !s.consecutiveFamilyKey)).toEqual(regular);
    const report = { at: new Date().toISOString(), passed: true, queries, mutations: 0, teacherIdentityConfirmed: true, additionalSlots: 2, existingMeetingConflicts: conflicts.length, regularSlotsUnchanged: true, bookingsCreated: 0, messagesSent: 0 };
    await writeFile('.tmp/nov27/emergency/live-read-report.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify(report));
  } finally { vi.unstubAllGlobals(); vi.unstubAllEnvs(); }
}, 90000);
