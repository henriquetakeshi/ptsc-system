import { describe, expect, it } from 'vitest';
import { teacherAvailabilitySlots, type AvailabilitySchedule, type TeacherAvailability } from '@/lib/domain/teacher-availability';
import { dateKey, displayTime } from '@/lib/domain/time';
import { canUseSlot } from '@/lib/domain/campus';

const dates = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];
const rows: TeacherAvailability[] = ['one', 'two', 'three', 'four', 'five', 'tuesday-only'].map(teacherId => ({ teacherId, inPersonSessions: ['Friday Morning'], inPersonIateSessions: ['TTHA'], inPersonObservations: '', onlineSessions: ['Friday Morning'], onlineIateSessions: ['TTHA'], onlineObservations: '' }));
const schedule: AvailabilitySchedule = { dates, campusWindows: rows.flatMap(r => (r.teacherId === 'tuesday-only' ? ['2026-12-01'] : ['2026-12-01', '2026-12-03']).map(date => ({ teacherId: r.teacherId, campus: 'IATE' as const, period: 'TTHA' as const, date, startMinutes: 840, endMinutes: 975 }))), unavailableDates: [{ teacherId: 'tuesday-only', date: '2026-12-03' }] };
describe('Coordinator-approved IATE schedule', () => {
  it('offers seven complete meetings from 14:00 through 16:00 with both formats, on confirmed weekdays only', () => {
    const slots = teacherAvailabilitySlots(rows, schedule), iate = slots.filter(s => s.inPersonCampus === 'IATE');
    expect(iate).toHaveLength(77);
    expect(iate.every(s => s.formats.includes('online') && s.formats.includes('in_person'))).toBe(true);
    expect(iate.every(s => +new Date(s.end) - +new Date(s.start) === 15 * 60000)).toBe(true);
    for (const id of ['one', 'two', 'three', 'four', 'five']) for (const date of ['2026-12-01', '2026-12-03']) {
      const day = iate.filter(s => s.teacherId === id && dateKey(s.start) === date);
      expect(day.map(s => displayTime(s.start))).toEqual(['14:00', '14:20', '14:40', '15:00', '15:20', '15:40', '16:00']);
      expect(displayTime(day.at(-1)!.end)).toBe('16:15');
      expect(day.every(s => canUseSlot({ campus: 'IATE' }, s, 'in_person') && !canUseSlot({ campus: 'Park Way' }, s, 'in_person') && canUseSlot({ campus: 'Park Way' }, s, 'online'))).toBe(true);
    }
    expect(iate.some(s => dateKey(s.start) === '2026-12-02' || dateKey(s.start) === '2026-12-04')).toBe(false);
  });
  it('blocks the absent teacher for the entire Thursday, including Park Way and online source selections', () => {
    const row = { ...rows[5], inPersonSessions: ['TTHM', 'Friday Morning'] as const, onlineSessions: ['TTHM', 'Friday Morning'] as const };
    const slots = teacherAvailabilitySlots([{ ...row, inPersonSessions: [...row.inPersonSessions], onlineSessions: [...row.onlineSessions] }], schedule);
    expect(slots.some(s => dateKey(s.start) === '2026-12-03')).toBe(false);
    expect(slots.filter(s => s.inPersonCampus === 'IATE')).toHaveLength(7);
    expect(slots.some(s => dateKey(s.start) === '2026-12-04')).toBe(true);
  });
  it('keeps the approved IATE anchor while applying narrower observations to each format', () => {
    const row = { ...rows[0], inPersonObservations: 'TTHA (14:10 - 15:30)', onlineObservations: 'TTHA (14:30 - 16:00)' };
    const slots = teacherAvailabilitySlots([row], schedule).filter(s => dateKey(s.start) === '2026-12-01');
    expect(slots.filter(s => s.formats.includes('in_person')).map(s => displayTime(s.start))).toEqual(['14:20', '14:40', '15:00']);
    expect(slots.filter(s => s.formats.includes('online')).map(s => displayTime(s.start))).toEqual(['14:40', '15:00', '15:20', '15:40']);
  });
  it('requires the source selection and the matching approved canonical teacher, period and date', () => {
    const removed = { ...rows[0], inPersonIateSessions: [], onlineIateSessions: [] };
    expect(teacherAvailabilitySlots([removed], schedule).some(s => displayTime(s.start) === '14:00')).toBe(false);
    const unknown = { ...rows[0], teacherId: 'unapproved' };
    expect(teacherAvailabilitySlots([unknown], schedule).some(s => displayTime(s.start) === '14:00')).toBe(false);
    const morning = { ...rows[0], inPersonIateSessions: ['TTHM'] as const, onlineIateSessions: ['TTHM'] as const };
    expect(teacherAvailabilitySlots([{ ...morning, inPersonIateSessions: [...morning.inPersonIateSessions], onlineIateSessions: [...morning.onlineIateSessions] }], schedule).some(s => displayTime(s.start) === '14:00')).toBe(false);
  });
  it('keeps assistant responses without selections valid and does not create offers from approval alone', () => {
    expect(teacherAvailabilitySlots([{ ...rows[0], inPersonSessions: [], onlineSessions: [], inPersonIateSessions: [], onlineIateSessions: [] }], schedule)).toEqual([]);
  });
  it('offers the confirmed 08:00 through 10:00 morning starts without applying the Park Way 09:30 anchor', () => {
    const row: TeacherAvailability = { ...rows[0], inPersonSessions: [], onlineSessions: [], inPersonIateSessions: ['TTHM'], onlineIateSessions: ['TTHM'] };
    const windows: AvailabilitySchedule = { dates, campusWindows: [{ teacherId: row.teacherId, campus: 'IATE', period: 'TTHM', date: dates[0], startMinutes: 480, endMinutes: 615 }] };
    const slots = teacherAvailabilitySlots([row], windows);
    expect(slots.map(s => displayTime(s.start))).toEqual(['08:00', '08:20', '08:40', '09:00', '09:20', '09:40', '10:00']);
    expect(displayTime(slots.at(-1)!.end)).toBe('10:15'); expect(slots.every(s => s.formats.length === 2)).toBe(true);
  });
  it('applies a canonical Park Way location correction without changing the student assignment or losing source restrictions', () => {
    const row: TeacherAvailability = { ...rows[0], inPersonSessions: [], onlineSessions: [], inPersonIateSessions: ['TTHA'], onlineIateSessions: ['TTHA'], inPersonObservations: 'TTHA (15:30 - 17:00)' };
    const slots = teacherAvailabilitySlots([row], { dates, parkWayOnlyTeacherIds: [row.teacherId] });
    expect(slots.length).toBeGreaterThan(0); expect(slots.filter(s => s.formats.includes('in_person')).every(s => s.inPersonCampus === 'Park Way' && displayTime(s.end) <= '17:00')).toBe(true);
    expect(slots.some(s => s.inPersonCampus === 'IATE')).toBe(false);
    expect(slots.every(s => s.teacherId === row.teacherId)).toBe(true);
  });
  it('keeps stable Park Way slot identities and hours when IATE approvals are added', () => {
    const row: TeacherAvailability = { ...rows[0], inPersonSessions: ['MWM', 'Friday Morning'], onlineSessions: ['MWM', 'Friday Morning'] };
    const base = teacherAvailabilitySlots([{ ...row, inPersonIateSessions: [], onlineIateSessions: [] }], { dates });
    const merged = teacherAvailabilitySlots([row], schedule);
    expect(merged.filter(s => s.inPersonCampus === 'Park Way')).toEqual(base);
    expect(merged.filter(s => dateKey(s.start) === '2026-12-04').every(s => s.inPersonCampus === 'Park Way' && canUseSlot({ campus: 'IATE' }, s, 'in_person'))).toBe(true);
  });
  it.each([
    { date: '2026-12-04' }, { startMinutes: 800 }, { endMinutes: 1100 }, { endMinutes: 840 }, { campus: 'Park Way' }, { period: 'Friday Afternoon' }
  ])('rejects a malformed or unapproved physical window: %j', patch => {
    const invalid = { ...schedule, campusWindows: [{ ...schedule.campusWindows![0], ...patch }] };
    expect(() => teacherAvailabilitySlots(rows, invalid as AvailabilitySchedule)).toThrow('MONDAY_AVAILABILITY');
  });
  it('rejects duplicate approvals and dates outside the campaign configuration', () => {
    expect(() => teacherAvailabilitySlots(rows, { ...schedule, campusWindows: [schedule.campusWindows![0], schedule.campusWindows![0]] })).toThrow('MONDAY_AVAILABILITY');
    expect(() => teacherAvailabilitySlots(rows, { ...schedule, campusWindows: [{ ...schedule.campusWindows![0], date: '2026-12-08' }] })).toThrow('MONDAY_AVAILABILITY');
  });
});
