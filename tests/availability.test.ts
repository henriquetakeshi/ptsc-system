import { describe, expect, it, vi } from 'vitest';
import { AVAILABILITY_PERIODS, availabilityRanges, availabilityScheduleSchema, teacherAvailabilitySlots, type TeacherAvailability } from '@/lib/domain/teacher-availability';
import { PTSC_CAMPAIGN_DATES } from '@/lib/domain/campaign';
import { displayTime } from '@/lib/domain/time';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import example from '../docs/monday-schema.example.json';
import { demoFixture } from '@/lib/demo/repository';

const row: TeacherAvailability = { teacherId: 'teacher-123', inPersonSessions: ['MWM', 'MWA'], inPersonObservations: '', onlineSessions: ['TTHM', 'TTHA'], onlineObservations: '' };
const schedule = { dates: ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22'] };

describe('Teacher form availability normalization', () => {
  it('reads consecutive complete restrictions separated by whitespace without discarding invalid text', () => {
    expect(availabilityRanges(['MWM', 'TTHM'], 'MWM (08:30 - 10:00) TTHM (08:30 - 10:00)', 'online')).toHaveLength(2);
    expect(() => availabilityRanges(['MWM', 'TTHM'], 'MWM (08:30 - 10:00) unrestricted TTHM (08:30 - 10:00)', 'online')).toThrow('MONDAY_AVAILABILITY');
    expect(() => availabilityRanges(['MWM'], 'MWM (08:30 - 10:00) MWM (09:30 - 11:00)', 'online')).toThrow('MONDAY_AVAILABILITY');
  });
  it('uses the confirmed campaign, fixed meeting duration and 20-minute grid in demo and configuration', () => {
    const { slots, students } = demoFixture();
    expect(example.availabilitySchedule).toEqual({ dates: PTSC_CAMPAIGN_DATES, slotMinutes: 15, gapMinutes: 5 });
    expect([...new Set(slots.map(s => s.start.slice(0, 10)))]).toEqual(PTSC_CAMPAIGN_DATES);
    expect([...new Set(students.map(s => s.session))].sort()).toEqual(['MWA', 'MWM', 'TTHA', 'TTHM']);
    expect(slots.every(s => +new Date(s.end) - +new Date(s.start) === 900000)).toBe(true);
    const morning = slots.filter(s => s.teacherId === 'demo-t1' && s.start.startsWith('2026-12-01') && displayTime(s.start) < '12:00');
    expect(morning.slice(0, 3).map(s => [displayTime(s.start), displayTime(s.end)])).toEqual([['09:30', '09:45'], ['09:50', '10:05'], ['10:10', '10:25']]);
    expect(displayTime(morning.at(-1)!.end)).toBe('11:45');
  });
  it('offers 14 complete meetings per selected date, including Friday, without adding Monday', () => {
    const source = { ...row, inPersonSessions: [...AVAILABILITY_PERIODS], onlineSessions: [...AVAILABILITY_PERIODS] };
    const slots = teacherAvailabilitySlots([source], { dates: [...PTSC_CAMPAIGN_DATES] });
    expect(slots).toHaveLength(56);
    const friday = slots.filter(s => s.start.startsWith('2026-12-04'));
    expect(friday).toHaveLength(14);
    expect([displayTime(friday[0].start), displayTime(friday[6].end), displayTime(friday[7].start), displayTime(friday.at(-1)!.end)]).toEqual(['09:30', '11:45', '15:30', '17:45']);
    expect(friday.every(s => s.formats.length === 2)).toBe(true);
    expect(slots.some(s => new Date(s.start).getUTCDay() === 1)).toBe(false);
    expect(teacherAvailabilitySlots([row], { dates: [...PTSC_CAMPAIGN_DATES] }).some(s => s.start.startsWith('2026-12-04'))).toBe(false);
  });
  it('uses only selected weekdays and Brasília instants', () => {
    const slots = teacherAvailabilitySlots([row], schedule);
    expect(slots).toHaveLength(56);
    expect(slots[0].start).toBe('2026-11-16T12:30:00.000Z');
    expect(slots.filter(s => s.start.startsWith('2026-11-16')).every(s => s.formats.join() === 'in_person')).toBe(true);
    expect(slots.filter(s => s.start.startsWith('2026-11-17')).every(s => s.formats.join() === 'online')).toBe(true);
    expect(slots.some(s => /2026-11-(20|21|22)/.test(s.start))).toBe(false);
  });
  it('intersects the teacher workday with the PTSC grid without moving its anchor', () => {
    const source = { ...row, inPersonObservations: 'MWM (09:35 - 11:00); MWA (13:30 - 16:30)' };
    const slots = teacherAvailabilitySlots([source], { dates: ['2026-11-16'] });
    expect(slots.map(s => displayTime(s.start))).toEqual(['09:50', '10:10', '10:30', '15:30', '15:50', '16:10']);
    expect(displayTime(slots.at(-1)!.end)).toBe('16:25');
    expect(slots.every(s => +new Date(s.end) - +new Date(s.start) === 900000)).toBe(true);
  });
  it('does not release online extensions from teacher observations without administrative approval', () => {
    const source = { ...row, onlineSessions: ['MWM', 'MWA'] as TeacherAvailability['onlineSessions'], onlineObservations: 'MWM (07:30 - 12:30); MWA (13:00 - 19:00)' };
    const slots = teacherAvailabilitySlots([source], { dates: ['2026-11-16'] });
    expect(slots).toHaveLength(14);
    expect(slots.every(s => s.formats.length === 2)).toBe(true);
    expect(displayTime(slots[0].start)).toBe('09:30');
    expect(displayTime(slots.at(-1)!.end)).toBe('17:45');
  });
  it('requires both the declared workday and internal approval for extensions, keeping them online only', () => {
    const source = { ...row, onlineSessions: ['MWM', 'MWA'] as TeacherAvailability['onlineSessions'], onlineObservations: 'MWM (07:30 - 12:30); MWA (13:00 - 19:00)', approvedOnlineObservations: 'MWM (07:30 - 12:30); MWA (13:00 - 19:00)' };
    const slots = teacherAvailabilitySlots([source], { dates: ['2026-11-16'] });
    expect(slots).toHaveLength(32);
    expect(displayTime(slots[0].start)).toBe('07:30');
    expect(slots[0].formats).toEqual(['online']);
    expect(slots.filter(s => s.formats.includes('in_person'))).toHaveLength(14);
    expect(displayTime(slots.at(-1)!.end)).toBe('18:45');
    const normal = teacherAvailabilitySlots([{ ...source, onlineObservations: '' }], { dates: ['2026-11-16'] });
    expect(normal).toHaveLength(14);
  });
  it('does not bridge a gap between an approved extension and the regular period', () => {
    const source: TeacherAvailability = { teacherId: 'teacher-123', inPersonSessions: [], inPersonObservations: '', onlineSessions: ['MWM'], onlineObservations: 'MWM (07:30 - 12:00)', approvedOnlineObservations: 'MWM (07:30 - 08:30)' };
    const times = teacherAvailabilitySlots([source], { dates: ['2026-11-16'] }).map(s => displayTime(s.start));
    expect(times).toContain('08:10');
    expect(times).toContain('09:30');
    for (const time of ['08:30', '08:50', '09:10']) expect(times).not.toContain(time);
  });
  it.each(['MWA (16:30 - 13:30)', 'MWA (13:30 - 25:00)', 'MWA (13:30 - 13:30)', 'MWA (13:30 - 16:30) menos às 15h', 'disponível apenas até 16:30', 'TTHA (13:30 - 16:30)', 'MWA (13:30 - 16:30); MWA (15:00 - 17:00)'])('rejects malformed, duplicate or unselected restrictions: %s', observation => {
    expect(() => availabilityRanges(['MWA'], observation, 'online')).toThrow('MONDAY_AVAILABILITY');
  });
  it('clips Friday workdays to the regular physical grid and rejects unknown references', () => {
    expect(availabilityRanges(['Friday Morning'], 'Friday Morning (08:00 - 12:00)', 'in_person')).toEqual([{ session: 'Friday Morning', start: 570, end: 720 }]);
    expect(availabilityRanges(['Friday Afternoon'], 'Friday Afternoon (13:30 - 19:00)', 'in_person')).toEqual([{ session: 'Friday Afternoon', start: 930, end: 1080 }]);
    expect(() => availabilityRanges(['MWA'], 'MWA (13:30 - 19:00)', 'in_person')).toThrow('MONDAY_AVAILABILITY');
    expect(() => availabilityRanges(['MWM'], 'Friday Morning (09:00 - 11:00)', 'online')).toThrow('MONDAY_AVAILABILITY');
  });
  it('accepts empty or progressively filled availability without inventing times', () => {
    expect(teacherAvailabilitySlots([], schedule)).toEqual([]);
    expect(teacherAvailabilitySlots([{ ...row, inPersonSessions: [], onlineSessions: [] }], schedule)).toEqual([]);
    expect(teacherAvailabilitySlots([row], { dates: [] })).toEqual([]);
    expect(() => teacherAvailabilitySlots([row, row], schedule)).toThrow('MONDAY_AVAILABILITY');
  });
  it('enforces the fixed timing configuration and real, unique dates', () => {
    for (const slotMinutes of [1, 14, 16, 30]) expect(availabilityScheduleSchema.safeParse({ ...schedule, slotMinutes }).success).toBe(false);
    for (const gapMinutes of [0, 4, 6]) expect(availabilityScheduleSchema.safeParse({ ...schedule, gapMinutes }).success).toBe(false);
    expect(availabilityScheduleSchema.safeParse({ dates: ['2026-02-30'] }).success).toBe(false);
    expect(availabilityScheduleSchema.safeParse({ dates: ['2026-11-16', '2026-11-16'] }).success).toBe(false);
  });
});

describe('Existing Monday form board contract', () => {
  function setup() {
    const config = mondayConfigSchema.parse(example), client = new MondayClient('test-secret', 'TEST_VERSION');
    config.availabilitySchedule = { campusWindows: [], unavailableDates: [], parkWayOnlyTeacherIds: [], dates: ['2026-11-16'], slotMinutes: 15, gapMinutes: 5 };
    const c = config.availability;
    const item = { id: 'response-456', name: 'Display names are never identity', column_values: [
      { id: c.email, text: 'Teacher@Example.test', value: JSON.stringify({ email: 'Teacher@Example.test' }) },
      { id: c.phone, text: '', value: null },
      { id: c.inPersonAvailability, text: null, value: '{"ids":[42]}', values: [{ id: '42', label: 'MWA' }] },
      { id: c.inPersonObservations, text: null, value: JSON.stringify('MWA (13:30 - 16:30)') },
      { id: c.onlineAvailability, text: 'MWM, MWA', value: '{"ids":[93,42]}' },
      { id: c.onlineObservations, text: 'MWA (13:00 - 19:00)', value: JSON.stringify({ text: 'MWA (13:00 - 19:00)' }) }
    ] };
    const teacher = { id: 'canonical-teacher-id', name: 'Canonical teacher name', column_values: [{ id: config.teacher.email, text: 'teacher@example.test', value: null }] };
    const items = vi.spyOn(client, 'items').mockImplementation(async board => board === config.teachersBoard ? [teacher] : [item]);
    return { repo: new MondayApiRepository(client, config), item, items, c, teacher, config };
  }
  it('reads official dropdown labels, text restrictions and canonical teacher email', async () => {
    const { repo, items } = setup(), slots = await repo.slots();
    expect(slots).toHaveLength(14);
    expect(slots.every(s => s.teacherId === 'canonical-teacher-id' && !('campus' in s))).toBe(true);
    expect(slots.filter(s => s.formats.includes('in_person'))).toHaveLength(3);
    expect(items).toHaveBeenCalledTimes(2);
  });
  it('sees an empty board, later submissions, restrictions and removals on the next read', async () => {
    const { repo, items, teacher, item, c, config } = setup();
    let submitted = false;
    items.mockImplementation(async board => board === config.teachersBoard ? [teacher] : submitted ? [item] : []);
    expect(await repo.slots()).toEqual([]);
    submitted = true;
    expect(await repo.slots()).toHaveLength(14);
    item.column_values.find(column => column.id === c.onlineObservations)!.value = JSON.stringify('MWM (10:00 - 11:00); MWA (16:00 - 17:00)');
    const changed = await repo.slots();
    expect(changed.filter(s => s.formats.includes('online')).map(s => displayTime(s.start))).toEqual(['10:10', '10:30', '16:10', '16:30']);
    submitted = false;
    expect(await repo.slots()).toEqual([]);
  });
  it('reads a mapped internal approval while the original seven form fields remain unchanged', async () => {
    const { repo, item, config, c } = setup();
    config.availability.approvedOnlineObservations = 'internal_approved_online';
    item.column_values.push({ id: 'internal_approved_online', text: 'MWA (15:30 - 19:00)', value: null });
    const slots = await repo.slots();
    expect(displayTime(slots.at(-1)!.end)).toBe('18:45');
    expect(slots.filter(s => s.formats.includes('in_person'))).toHaveLength(3);
    item.column_values.find(column => column.id === c.onlineObservations)!.value = JSON.stringify('MWA (15:30 - 18:00)');
    expect(displayTime((await repo.slots()).at(-1)!.end)).toBe('17:45');
  });
  it('blocks unknown labels and ambiguous identities without trusting teacher names', async () => {
    const { repo, item, c, teacher, items } = setup();
    item.column_values.find(column => column.id === c.inPersonAvailability)!.values![0].label = 'MWX';
    await expect(repo.slots()).rejects.toMatchObject({ code: 'MONDAY_AVAILABILITY' });
    item.column_values.find(column => column.id === c.inPersonAvailability)!.values![0].label = 'MWA';
    items.mockImplementation(async board => board === example.teachersBoard ? [teacher, { ...teacher, id: 'other-id' }] : [item]);
    await expect(repo.slots()).rejects.toMatchObject({ code: 'MONDAY_AVAILABILITY' });
  });
  it('reads the exact Friday labels without opening unapproved extensions', async () => {
    const { repo, item, c, config } = setup();
    config.availabilitySchedule.dates = [...PTSC_CAMPAIGN_DATES];
    item.column_values.find(column => column.id === c.inPersonAvailability)!.values![0].label = 'Friday Afternoon';
    item.column_values.find(column => column.id === c.inPersonObservations)!.value = JSON.stringify('Friday Afternoon (15:30 - 16:30)');
    item.column_values.find(column => column.id === c.onlineAvailability)!.text = 'Friday Morning, Friday Afternoon';
    item.column_values.find(column => column.id === c.onlineObservations)!.value = JSON.stringify('Friday Afternoon (13:00 - 19:00)');
    const slots = await repo.slots();
    expect(slots).toHaveLength(14);
    expect(slots.every(s => s.start.startsWith('2026-12-04'))).toBe(true);
    expect(slots.filter(s => s.formats.includes('in_person'))).toHaveLength(3);
  });
  it('matches a declared email alias only to one current canonical employee', async () => {
    const { repo, config, item, teacher, items } = setup();
    config.teacherGroup = 'current'; config.teacherEmailAliases = ['personal_email'];
    teacher.column_values[0].text = 'school@example.test';
    teacher.column_values.push({ id: 'personal_email', text: 'teacher@example.test', value: null });
    expect((await repo.slots()).every(slot => slot.teacherId === teacher.id)).toBe(true);
    expect(items).toHaveBeenCalledWith(config.teachersBoard, expect.arrayContaining(['personal_email']), 'current');
    items.mockImplementation(async board => board === config.teachersBoard ? [teacher, { ...teacher, id: 'ambiguous-person' }] : [item]);
    await expect(repo.slots()).rejects.toMatchObject({ code: 'MONDAY_AVAILABILITY' });
  });
});
