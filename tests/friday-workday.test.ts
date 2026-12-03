import { describe, expect, it } from 'vitest';
import { availabilityRanges, teacherAvailabilitySlots, type TeacherAvailability } from '@/lib/domain/teacher-availability';
import { displayTime } from '@/lib/domain/time';
const row: TeacherAvailability = { teacherId: 'test-teacher', inPersonSessions: ['Friday Morning', 'Friday Afternoon'], inPersonObservations: 'Friday All Day (08:30 - 18:00)', onlineSessions: [], onlineObservations: '' };
describe('Friday workday shorthand approved on 24 November', () => {
  it('splits a full Friday workday into two regular grids with a lunch gap', () => {
    const slots = teacherAvailabilitySlots([row], { dates: ['2026-12-04'] });
    expect(slots).toHaveLength(14);
    expect(slots.map(s => displayTime(s.start))).toEqual(['09:30', '09:50', '10:10', '10:30', '10:50', '11:10', '11:30', '15:30', '15:50', '16:10', '16:30', '16:50', '17:10', '17:30']);
  });
  it('honors an early workday end without opening the other unselected turn', () => {
    const slots = teacherAvailabilitySlots([{ ...row, inPersonSessions: ['Friday Afternoon'], inPersonObservations: 'FRIDAY ALL DAY (09:00 - 17:00)' }], { dates: ['2026-12-04'] });
    expect(slots.map(s => displayTime(s.start))).toEqual(['15:30', '15:50', '16:10', '16:30']);
  });
  it('clips a morning ending at 12:30 and does not invent an afternoon selection', () => {
    const slots = teacherAvailabilitySlots([{ ...row, inPersonSessions: ['Friday Morning'], inPersonObservations: 'Friday Morning (08:30 - 12:30)' }], { dates: ['2026-12-04'] });
    expect(slots).toHaveLength(7); expect(slots.every(s => displayTime(s.end) < '12:00')).toBe(true);
  });
  it('rejects duplicate or unselected Friday clauses and malformed free text', () => {
    for (const observation of ['Friday All Day (08:30 - 18:00); Friday Morning (09:00 - 12:00)', 'Friday All Day (08:30 - 18:00) except 10:00']) expect(() => availabilityRanges(row.inPersonSessions, observation, 'in_person')).toThrow('MONDAY_AVAILABILITY');
    expect(() => availabilityRanges(['MWA'], row.inPersonObservations, 'online')).toThrow('MONDAY_AVAILABILITY');
  });
});
