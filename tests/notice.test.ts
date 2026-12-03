import { describe, expect, it } from 'vitest';
import { canBook, canManage } from '@/lib/domain/time';
const start = '2026-12-01T15:00:00-03:00';
const slot = { start, end: '2026-12-01T15:15:00-03:00' };
describe('Two-hour minimum notice', () => {
  it.each([
    ['2026-12-01T12:59:59.999-03:00', true],
    ['2026-12-01T13:00:00.000-03:00', true],
    ['2026-12-01T13:00:00.001-03:00', false],
    ['2026-12-01T15:00:00-03:00', false],
    ['2026-12-01T16:00:00-03:00', false],
  ])('booking and family management at %s: %s', (instant, allowed) => {
    const now = new Date(instant);
    expect(canBook(slot, now)).toBe(allowed);
    expect(canManage('guardian', start, now)).toBe(allowed);
    expect(canManage('teacher', start, now)).toBe(false);
    expect(canManage('admin', start, now)).toBe(true);
  });
  it('compares instants across midnight and browser offsets', () => {
    const tomorrow = { start: '2026-12-02T01:00:00-03:00', end: '2026-12-02T01:15:00-03:00' };
    expect(canBook(tomorrow, new Date('2026-12-02T02:00:00Z'))).toBe(true);
    expect(canBook(tomorrow, new Date('2026-12-02T02:00:00.001Z'))).toBe(false);
  });
  it('allows same-day mornings and afternoons with enough notice', () => {
    expect(canBook({ start: '2026-12-01T09:30:00-03:00', end: '2026-12-01T09:45:00-03:00' }, new Date('2026-12-01T07:30:00-03:00'))).toBe(true);
    expect(canBook(slot, new Date('2026-12-01T12:00:00-03:00'))).toBe(true);
  });
  it('rejects invalid instants and nonpositive intervals', () => {
    expect(canBook({ ...slot, start: 'invalid' }, new Date())).toBe(false);
    expect(canBook({ ...slot, end: 'invalid' }, new Date())).toBe(false);
    expect(canBook({ ...slot, end: start }, new Date('2026-11-30'))).toBe(false);
    expect(canBook(slot, new Date('invalid'))).toBe(false);
    expect(canManage('guardian', 'invalid', new Date())).toBe(false);
  });
});
