import { it, expect, vi } from 'vitest';
import { writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { findSchedulingStudents } from '@/lib/domain/access';
import { dateKey, displayTime } from '@/lib/domain/time';
import { canUseSlot } from '@/lib/domain/campus';

it('validates both campuses, canonical teachers and approved schedules against Monday queries only', async () => {
  vi.stubEnv('NODE_ENV', 'development'); nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
  const config = mondayConfigSchema.parse(JSON.parse(process.env.MONDAY_SCHEMA_JSON!));
  const original = globalThis.fetch; let reads = 0;
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    if (String(input) !== 'https://api.monday.com/v2' || typeof init?.body !== 'string' || !JSON.parse(init.body).query.trim().startsWith('query')) throw new Error('Queries only; no booking or messaging permitted.');
    reads++; return original(input, init);
  });
  try {
    const repo = new MondayApiRepository(new MondayClient(process.env.MONDAY_API_TOKEN!, process.env.MONDAY_API_VERSION!), config);
    const baseline = await repo.snapshot(), fullQueries = reads;
    const cold = await repo.searchSnapshot(), coldQueries = reads - fullQueries;
    expect(cold.students.map(s => [s.id, s.campus, s.teacherId]).sort()).toEqual(baseline.students.map(s => [s.id, s.campus, s.teacherId]).sort());
    const beforeWarm = reads; await repo.searchSnapshot(); const warmQueries = reads - beforeWarm;
    expect(warmQueries).toBe(1); expect(coldQueries).toBe(8);
    const iate = baseline.students.filter(s => s.campus === 'IATE'), iateSlots = baseline.slots.filter(s => s.inPersonCampus === 'IATE');
    expect(iate).toHaveLength(38);
    expect(iate.filter(s => s.teacherId === '13035606218')).toHaveLength(0);
    expect(iate.filter(s => s.teacherId === '11258412386')).toHaveLength(12);
    expect(iate.filter(s => !s.teacherId)).toHaveLength(0);
    expect(iate.filter(s => s.teacherId === '18001570839')).toHaveLength(8);
    expect(iateSlots).toHaveLength(119);
    for (const window of config.availabilitySchedule.campusWindows) {
      const slots = iateSlots.filter(s => s.teacherId === window.teacherId && dateKey(s.start) === window.date && Number(displayTime(s.start).slice(0, 2)) < 12 === (window.period === 'TTHM'));
      expect(slots).toHaveLength(7);
      expect(displayTime(slots[0].start)).toBe(window.period === 'TTHM' ? '08:00' : '14:00');
      expect(displayTime(slots.at(-1)!.start)).toBe(window.period === 'TTHM' ? '10:00' : '16:00');
      expect(slots.every(s => s.formats.includes('online') && s.formats.includes('in_person'))).toBe(true);
    }
    expect(baseline.slots.some(s => s.teacherId === '8437235475' && dateKey(s.start) === '2026-12-03')).toBe(false);
    expect(baseline.slots.filter(s => dateKey(s.start) === '2026-12-04' && s.formats.includes('in_person')).every(s => s.inPersonCampus === 'Park Way' && canUseSlot({ campus: 'IATE' }, s, 'in_person'))).toBe(true);
    const actor = { email: 'synthetic-read-only@example.test', role: 'guardian' as const, sessionId: 'synthetic-read-only' };
    expect(findSchedulingStudents(actor, cold, iate.find(s => s.teacherId)!.name).some(r => r.campus === 'IATE')).toBe(true);
    const activeAffected = baseline.meetings.filter(m => m.status === 'active' && !baseline.slots.some(s => s.id === m.slotId && s.teacherId === (m.teachingRule?.primaryTeacherId ?? m.teacherId) && s.formats.includes(m.format)));
    await writeFile('.tmp/nov26/iate/meetings-outside-offer.private.json', JSON.stringify(activeAffected.map(m => ({ id: m.id, teacherId: m.teacherId, start: m.start, end: m.end, format: m.format, campus: m.campus ?? baseline.students.find(s => s.id === m.studentId)?.campus, hasApprovedRequest: m.onlineRequest?.status === 'approved', sameTimeInCurrentOffer: baseline.slots.some(s => s.teacherId === m.teacherId && s.start === m.start && s.end === m.end && s.formats.includes(m.format)), timeOverlapsApprovedIateWindow: config.availabilitySchedule.campusWindows.some(w => w.teacherId === m.teacherId && w.date === dateKey(m.start)), thursdayAbsence: config.availabilitySchedule.unavailableDates.some(w => w.teacherId === m.teacherId && w.date === dateKey(m.start)) })), null, 2));
    const report = { at: new Date().toISOString(), passed: true, queries: reads, mutationsDuringThisCheck: 0, bookingsWritten: 0, messagesSent: 0, students: baseline.students.length, iateStudents: iate.length, iateAssigned: iate.filter(s => s.teacherId).length, iateUnassigned: iate.filter(s => !s.teacherId).length, slots: baseline.slots.length, approvedIateSlots: iateSlots.length, approvedWindows: config.availabilitySchedule.campusWindows.length, reassignmentVerified: true, mainTeachersAndCampusIdsVerified: true, bothFormatsVerified: true, thursdayAbsenceVerified: true, fridayParkWayVerified: true, fullQueries, coldQueries, warmQueries, existingActiveMeetingsOutsideCurrentOffer: activeAffected.length, academicIdentitiesLogged: false };
    await writeFile('.tmp/nov26/iate/live-read-report.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify(report));
  } finally { vi.unstubAllEnvs(); vi.unstubAllGlobals(); }
}, 90000);
