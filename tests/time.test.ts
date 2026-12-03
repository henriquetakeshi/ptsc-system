import { describe, expect, it } from 'vitest';
import { canBook, canManage, conflictsWithBreak, dateKey, hasMeetingEnded, overlaps } from '@/lib/domain/time';
const d = (time: string) => new Date(`2026-11-13T${time}:00-03:00`);
const slot = (time: string, day = '2026-11-13') => ({ start: `${day}T${time}:00-03:00`, end: `${day}T18:00:00-03:00` });
describe('Brasília deadlines', () => {
  it('groups active meetings as completed only at their ending instant, regardless of time zone', () => {
    const meeting = { status: 'active' as const, end: '2026-12-01T13:15:00-03:00' };
    expect(hasMeetingEnded(meeting, new Date('2026-12-01T16:14:59.999Z'))).toBe(false);
    expect(hasMeetingEnded(meeting, new Date('2026-12-01T16:15:00Z'))).toBe(true);
    expect(hasMeetingEnded(meeting, new Date('2026-12-02T00:00:00Z'))).toBe(true);
    expect(meeting.status).toBe('active');
  });
  it('keeps cancelled, requested and invalid meeting times out of completed meetings', () => {
    const now = new Date('2026-12-02T00:00:00Z');
    for (const status of ['cancelled', 'requested'] as const) expect(hasMeetingEnded({ status, end: '2026-12-01T13:15:00-03:00' }, now)).toBe(false);
    expect(hasMeetingEnded({ status: 'active', end: 'invalid' }, now)).toBe(false);
    expect(hasMeetingEnded({ status: 'active', end: now.toISOString() }, new Date('invalid'))).toBe(false);
  });
  it.each([['08:59', true], ['09:00', true], ['09:01', true], ['15:29', false], ['15:30', false]])('management at %s', (time, expected) => {
    expect(canManage('guardian', slot('15:00').start, d(time))).toBe(expected);
    expect(canManage('admin', slot('15:00').start, d(time))).toBe(true);
    expect(canManage('teacher', slot('15:00').start, d(time))).toBe(false);
  });
  it.each([['08:59', '09:30', false], ['09:00', '09:30', false], ['09:01', '15:29', true], ['09:01', '15:30', true], ['15:29', '15:30', false], ['15:30', '15:30', false]])('booking %s -> %s', (now, start, expected) => expect(canBook(slot(start), d(now))).toBe(expected));
  it('future mornings and different UTC date', () => {
    expect(canBook(slot('09:00', '2026-11-14'), d('15:00'))).toBe(true);
    expect(canManage('guardian', slot('09:00', '2026-11-14').start, d('23:59'))).toBe(true);
    expect(canBook(slot('09:00', '2026-11-12'), d('07:59'))).toBe(false);
    expect(dateKey('2026-11-14T01:00:00Z')).toBe('2026-11-13');
  });
  it('compares instants, not browser offsets', () => {
    expect(canManage('guardian', slot('15:00').start, new Date('2026-11-13T12:00:00.001Z'))).toBe(true);
    expect(canManage('guardian', slot('15:00').start, new Date('2026-11-13T11:59:59.999Z'))).toBe(true);
    expect(dateKey('2018-11-04T03:30:00Z')).toBe('2018-11-04');
  });
  it('uses the meeting start rather than a fixed morning cutoff', () => {
    for (const instant of ['2026-11-13T12:00:59.000Z', '2026-11-13T12:00:59.999Z']) {
      expect(canManage('guardian', slot('15:00').start, new Date(instant))).toBe(true);
      expect(canBook(slot('09:30'), new Date(instant))).toBe(false);
    }
    const closed = new Date('2026-11-13T12:01:00.000Z');
    expect(canManage('guardian', slot('15:00').start, closed)).toBe(true);
    expect(canBook(slot('09:30'), closed)).toBe(false);
    expect(canBook(slot('13:30'), closed)).toBe(true);
    expect(canBook(slot('15:30'), closed)).toBe(true);
  });
  it('half-open intervals allow adjacent bookings', () => {
    expect(overlaps({ start: '2026-11-13T13:00:00Z', end: '2026-11-13T13:30:00Z' }, { start: '2026-11-13T13:30:00Z', end: '2026-11-13T14:00:00Z' })).toBe(false);
  });
  it('requires five full minutes between meetings in either order', () => {
    const first = { start: '2026-12-01T09:30:00-03:00', end: '2026-12-01T09:45:00-03:00' };
    for (const start of ['09:45:00', '09:49:00', '09:49:59.999']) {
      const next = { start: `2026-12-01T${start}-03:00`, end: '2026-12-01T10:05:00-03:00' };
      expect(conflictsWithBreak(first, next)).toBe(true);
      expect(conflictsWithBreak(next, first)).toBe(true);
    }
    const next = { start: '2026-12-01T09:50:00-03:00', end: '2026-12-01T10:05:00-03:00' };
    expect(conflictsWithBreak(first, next)).toBe(false);
    expect(conflictsWithBreak(next, first)).toBe(false);
  });
});
