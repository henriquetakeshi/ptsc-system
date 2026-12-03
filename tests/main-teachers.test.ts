import { describe, expect, it, vi } from 'vitest';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { SchedulingService } from '@/lib/domain/scheduling';
import { MemoryStore } from '@/lib/auth/store';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { SlotHolds } from '@/lib/integrations/slot-holds';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import example from '../docs/monday-schema.example.json';

type Item = Awaited<ReturnType<MondayClient['items']>>[number];
function setup() {
  const config = mondayConfigSchema.parse(example), client = new MondayClient('test-token', 'TEST_VERSION');
  config.studentBoards = [{ id: 'park-way', campus: 'Park Way', session: 'TTHM', student: { teacherId: 'main_teacher', guardianEmails: 'guardian' }, teacherBindings: { Main: 'main-id', Assistant: 'assistant-id' } }];
  config.unassignedTeacherPolicy = 'no_slots';
  const values = (data: Record<string, string>) => Object.entries(data).map(([id, text]) => ({ id, text, value: null }));
  const teachers: Item[] = ['main', 'assistant'].map(role => ({ id: `${role}-id`, name: `${role} canonical name`, column_values: values({ [config.teacher.email]: `${role}@example.test`, [config.teacher.whatsappConsent]: 'false' }) }));
  const c = config.availability;
  const answers: Item[] = ['main', 'assistant'].map(role => ({ id: `${role}-answer`, name: 'Form name is not assignment', column_values: values({ [c.email]: `${role}@example.test`, [c.phone]: '', [c.inPersonAvailability]: role === 'main' ? 'TTHM' : '', [c.onlineAvailability]: role === 'main' ? 'TTHM' : '', [c.inPersonObservations]: '', [c.onlineObservations]: '' }) }));
  const students: Item[] = [{ id: 'student', name: 'Official student', column_values: values({ main_teacher: 'Main', assistant_co_teacher: 'Assistant', guardian: 'family@example.test' }) }, { id: 'unassigned', name: 'No main teacher', column_values: values({ main_teacher: '', assistant_co_teacher: 'Assistant', guardian: 'family@example.test' }) }];
  const items = vi.spyOn(client, 'items').mockImplementation(async board => board === 'park-way' ? students : board === config.teachersBoard ? teachers : board === config.availabilityBoard ? answers : []);
  const query = vi.spyOn(client, 'query').mockResolvedValue({}), repo = new MondayApiRepository(client, config);
  const set = (role: 'main' | 'assistant', key: keyof typeof c, value: string, officialLabels = false) => {
    const cell = answers.find(a => a.id === `${role}-answer`)!.column_values.find(v => v.id === c[key])!;
    cell.text = value; cell.value = null;
    if (officialLabels) { cell.values = value.split(',').filter(Boolean).map((label, n) => ({ id: String(n), label: label.trim() })); cell.text = null; cell.value = JSON.stringify({ ids: cell.values.map(v => +v.id) }); }
  };
  config.availabilitySchedule.campusWindows = ['2026-12-01', '2026-12-03'].flatMap(date => [{ teacherId: 'main-id', campus: 'IATE' as const, period: 'TTHM' as const, date, startMinutes: 570, endMinutes: 630 }, { teacherId: 'main-id', campus: 'IATE' as const, period: 'TTHA' as const, date, startMinutes: 840, endMinutes: 960 }]);
  return { config, repo, items, query, set };
}

describe('Main teacher assignment and teacher location per modality', () => {
  it('uses only Main Teacher and accepts an assistant answer with both availability fields empty', async () => {
    const { repo, config, items } = setup(), snapshot = await repo.snapshot();
    expect(snapshot.students.map(s => s.teacherId)).toEqual(['main-id', '']);
    expect(snapshot.teachers).toHaveLength(2);
    expect(snapshot.slots.length).toBeGreaterThan(0);
    expect(snapshot.slots.every(s => s.teacherId === 'main-id')).toBe(true);
    expect(items).toHaveBeenCalledWith('park-way', ['main_teacher', 'guardian']);
    expect(items.mock.calls.filter(([board]) => board === 'park-way').every(([, fields]) => !fields?.includes('assistant_co_teacher'))).toBe(true);
    expect(config.studentBoards[0].student?.teacherId).toBe('main_teacher');
  });
  it('does not offer an assistant slot to a student whose main teacher has no availability', async () => {
    const { repo, set, query } = setup();
    set('main', 'inPersonAvailability', ''); set('main', 'onlineAvailability', '');
    set('assistant', 'onlineAvailability', 'TTHM');
    const snapshot = await repo.snapshot(), clock = { now: () => new Date('2026-11-19T12:00:00-03:00') };
    const service = new SchedulingService(repo, new MemoryLockProvider(), new DemoCalendar(), new DemoMessages(), new DemoMessages(), [], new SlotHolds(new MemoryStore(), 'test-secret', clock), clock);
    const actor = { email: 'family@example.test', role: 'guardian' as const, sessionId: 'family-session' };
    expect(snapshot.slots.every(s => s.teacherId === 'assistant-id')).toBe(true);
    expect(await service.availability(actor, 'student', 'online')).toEqual([]);
    await expect(service.reserve(actor, { studentId: 'student', slotId: snapshot.slots[0].id, format: 'online' })).rejects.toMatchObject({ code: 'UNAVAILABLE' });
    expect(query).not.toHaveBeenCalled();
  });
  it('preserves physical IATE locations, uses their approved online hours and reads uppercase Friday labels', async () => {
    const { repo, set } = setup();
    set('main', 'inPersonAvailability', 'TTHM IATE, TTHA IATE, FRIDAY MORNING, FRIDAY AFTERNOON', true);
    set('main', 'onlineAvailability', 'MWM, MWA, TTHM IATE, TTHA IATE, FRIDAY MORNING, FRIDAY AFTERNOON', true);
    const { slots } = await repo.snapshot();
    expect(slots).toHaveLength(46);
    expect(slots.filter(s => s.formats.includes('in_person'))).toHaveLength(32);
    expect(slots.filter(s => s.inPersonCampus === 'IATE')).toHaveLength(18);
    expect(slots.filter(s => s.start.startsWith('2026-12-04')).every(s => s.inPersonCampus === 'Park Way')).toBe(true);
    expect(slots.every(s => !('campus' in s))).toBe(true);
  });
  it('uses the approved IATE hours when both online labels exist and keeps teacher restrictions', async () => {
    const { repo, set } = setup();
    set('main', 'inPersonAvailability', '');
    set('main', 'onlineAvailability', 'TTHM, TTHM Iate');
    set('main', 'onlineObservations', 'TTHM (09:35 - 11:00)');
    const initial = await repo.slots();
    expect(initial).toHaveLength(4);
    set('main', 'onlineAvailability', 'TTHM');
    expect(await repo.slots()).toHaveLength(6);
  });
  it('rejects ambiguous physical locations for the same teacher shift', async () => {
    const { repo, set } = setup();
    set('main', 'inPersonAvailability', 'TTHM, TTHM IATE', true); set('main', 'onlineAvailability', '');
    await expect(repo.slots()).rejects.toMatchObject({ code: 'MONDAY_AVAILABILITY' });
  });
  it.each(['TTHM IATE extra', 'TTHX IATE', 'TTHM PARK WAY', 'TTHM, TTHM'])('rejects an unrecognized or duplicate selection: %s', async label => {
    const { repo, set } = setup(); set('main', 'onlineAvailability', label);
    await expect(repo.slots()).rejects.toMatchObject({ code: 'MONDAY_AVAILABILITY' });
  });
  it('does not discard an invalid observation when filtering an IATE in-person period', async () => {
    const { repo, set } = setup();
    set('main', 'inPersonAvailability', 'TTHM IATE'); set('main', 'inPersonObservations', 'TTHM (09:30 - 10:30) unknown restriction');
    await expect(repo.slots()).rejects.toMatchObject({ code: 'MONDAY_AVAILABILITY' });
  });
});
