import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { teacherAvailabilitySlots, availabilityScheduleSchema } from '@/lib/domain/teacher-availability';
import { DemoRepository } from '@/lib/demo/repository';
import { SchedulingService } from '@/lib/domain/scheduling';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { MemoryStore } from '@/lib/auth/store';
import { SlotHolds } from '@/lib/integrations/slot-holds';
import { decodeRecord, encodeRecord } from '@/lib/integrations/monday-record';
import type { Actor, Slot } from '@/lib/domain/model';

const actor: Actor = { role: 'guardian', email: 'familia@example.test', sessionId: 'same-mother' };
const teacherId = 'demo-t2', date = '2026-12-01';
const additionalInPersonSlots = [[810, 825], [825, 840]].map(([startMinutes, endMinutes]) => ({ teacherId, date, startMinutes, endMinutes, campus: 'Park Way' as const, consecutiveFamilyKey: 'explicit-one-day-pair' }));
const row = { teacherId, inPersonSessions: [], onlineSessions: [], inPersonObservations: '', onlineObservations: '' };
const slots = () => teacherAvailabilitySlots([row], { dates: [date], additionalInPersonSlots });
async function setup(offers: Slot[] = slots()) {
  const repo = new DemoRepository(), original = repo.snapshot.bind(repo);
  vi.spyOn(repo, 'snapshot').mockImplementation(async () => ({ ...await original(), slots: offers }));
  const messages = new DemoMessages(), clock = { now: () => new Date('2026-11-27T12:00:00Z') };
  const service = new SchedulingService(repo, new MemoryLockProvider(), new DemoCalendar(), messages, messages, [], new SlotHolds(new MemoryStore(), 'synthetic-holds', clock), clock);
  const book = async (studentId: string, index: number, owner = actor) => {
    const hold = await service.reserve(owner, { studentId, slotId: offers[index].id, format: 'in_person' });
    return service.execute(owner, { action: 'book', operationId: randomUUID(), studentId, slotId: offers[index].id, format: 'in_person', holdToken: hold.token, contact: { name: 'Mãe de Exemplo', email: owner.email, phone: '61991234567', whatsappConsent: false } });
  };
  return { service, repo, book };
}

describe('Explicit same-family consecutive in-person exception', () => {
  it('adds exactly two 15-minute physical slots on the authorized teacher/date without expanding the source or online', () => {
    const result = teacherAvailabilitySlots([row, { ...row, teacherId: 'other' }], { dates: [date, '2026-12-02'], additionalInPersonSlots });
    expect(result).toHaveLength(2);
    expect(result.map(s => [s.start, s.end, s.formats, s.inPersonCampus])).toEqual([
      ['2026-12-01T16:30:00.000Z', '2026-12-01T16:45:00.000Z', ['in_person'], 'Park Way'],
      ['2026-12-01T16:45:00.000Z', '2026-12-01T17:00:00.000Z', ['in_person'], 'Park Way']
    ]);
    expect(teacherAvailabilitySlots([row], { dates: [date] })).toEqual([]);
    expect(teacherAvailabilitySlots([row], { dates: [date], additionalInPersonSlots, unavailableDates: [{ teacherId, date }] })).toEqual([]);
    expect(() => teacherAvailabilitySlots([], { dates: [date], additionalInPersonSlots })).toThrow('MONDAY_AVAILABILITY');
    expect(availabilityScheduleSchema.safeParse({ dates: [date], additionalInPersonSlots: [{ ...additionalInPersonSlots[0], endMinutes: 840 }] }).success).toBe(false);
    expect(availabilityScheduleSchema.safeParse({ dates: ['2026-12-02'], additionalInPersonSlots }).success).toBe(false);
  });
  it.each([false, true])('books two different students of the same verified owner in either order and preserves Monday records (reverse %s)', async reverse => {
    const { service, book } = await setup();
    const first = await book('demo-s2', reverse ? 1 : 0);
    const sibling = { ...actor, sessionId: 'new-session-same-email' };
    expect((await service.availability(sibling, 'demo-s5', 'in_person')).find(s => s.id === slots()[reverse ? 0 : 1].id)?.available).toBe(true);
    const second = await book('demo-s5', reverse ? 0 : 1, sibling);
    expect(first.ownerEmail).toBe(second.ownerEmail);
    const columns = Array.from({ length: 16 }, (_, i) => `record-${i}`), encoded = encodeRecord(second, columns);
    expect(decodeRecord(columns.map(id => encoded[id].text)).end).toBe(second.end);
    await expect(service.execute(actor, { action: 'cancel', operationId: randomUUID(), studentId: first.studentId, meetingId: first.id, expectedRevision: first.revision, format: first.format, contact: first.contact })).resolves.toMatchObject({ status: 'cancelled' });
  });
  it('keeps the five-minute break for another family and blocks occupied intervals for everyone', async () => {
    const { service, book } = await setup();
    await book('demo-s2', 0);
    const other = { ...actor, email: 'outra@example.test', sessionId: 'another-mother' };
    await expect(book('demo-s5', 1, other)).rejects.toMatchObject({ code: 'CONFLICT' });
    await expect(book('demo-s5', 0)).rejects.toMatchObject({ code: 'FAMILY_TIME_CONFLICT' });
    expect((await service.availability(actor, 'demo-s5', 'online'))).toEqual([]);
  });
  it('keeps normal break protection when the explicit pair permission is missing', async () => {
    const offers = slots().map(s => ({ ...s, consecutiveFamilyKey: undefined }));
    const { book } = await setup(offers);
    await book('demo-s2', 0);
    await expect(book('demo-s5', 1)).rejects.toMatchObject({ code: 'CONFLICT' });
  });
  it('coordinates adjacent holds across sessions only for the same verified owner, never overlaps', async () => {
    const { service } = await setup(), offers = slots();
    await service.reserve(actor, { studentId: 'demo-s2', slotId: offers[0].id, format: 'in_person' });
    await expect(service.reserve({ ...actor, email: 'outra@example.test', sessionId: 'other' }, { studentId: 'demo-s5', slotId: offers[1].id, format: 'in_person' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    await expect(service.reserve({ ...actor, sessionId: 'same-owner-another-session' }, { studentId: 'demo-s5', slotId: offers[1].id, format: 'in_person' })).resolves.toHaveProperty('token');
    await expect(service.reserve(actor, { studentId: 'demo-s5', slotId: offers[0].id, format: 'in_person' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
  });
});
