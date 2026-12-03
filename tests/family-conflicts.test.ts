import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { assertFamilyTimeAvailable, familyLocks } from '@/lib/domain/family-conflicts';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import { MemoryStore } from '@/lib/auth/store';
import { SlotHolds } from '@/lib/integrations/slot-holds';
import { SchedulingService } from '@/lib/domain/scheduling';
import type { Actor, Meeting, ReservationLockProvider, Snapshot } from '@/lib/domain/model';

const family: Actor = { email: 'family@example.test', role: 'guardian', sessionId: 'family-one' };
const admin: Actor = { email: 'admin@example.test', role: 'admin', sessionId: 'admin' };
const contact = { name: 'Responsável de Exemplo', email: family.email, phone: '61991234567', whatsappConsent: false };
const clock = { now: () => new Date('2026-11-30T12:00:00-03:00') };
const start = '2026-12-03T13:00:00-03:00', end = '2026-12-03T13:15:00-03:00';
class ResourceLocks implements ReservationLockProvider {
  private tails = new Map<string, Promise<void>>();
  async run<T>(keys: string[], work: () => Promise<T>): Promise<T> {
    const previous = keys.map(key => this.tails.get(key) ?? Promise.resolve());
    let release!: () => void; const next = new Promise<void>(resolve => { release = resolve; });
    keys.forEach(key => this.tails.set(key, next));
    await Promise.all(previous);
    try { return await work(); } finally { release(); }
  }
}
function setup() {
  const state: Snapshot = {
    teachers: ['a', 'b'].map(id => ({ id, name: `Teacher ${id}`, email: `${id}@example.test`, phone: '+5561991234567', whatsappConsent: false })),
    students: ['a', 'b'].map(id => ({ id, name: `Aluno ${id}`, teacherId: id, session: 'TTHA', campus: 'Park Way', guardianEmails: [family.email] })),
    slots: ['a', 'b'].flatMap(id => [{ id: id + '-slot', teacherId: id, start, end, enabled: true, formats: ['in_person', 'online'] }, { id: id + '-later', teacherId: id, start: '2026-12-03T14:00:00-03:00', end: '2026-12-03T14:15:00-03:00', enabled: true, formats: ['in_person', 'online'] }]), meetings: []
  };
  const repo = { snapshot: async () => structuredClone(state), slots: async () => structuredClone(state.slots), save: vi.fn(async (m: Meeting, fresh: boolean) => { const i = state.meetings.findIndex(row => row.id === m.id); if (fresh) state.meetings.push(structuredClone(m)); else state.meetings[i] = structuredClone(m); return structuredClone(m); }) };
  const locks = new ResourceLocks(), store = new MemoryStore(), messages = new DemoMessages(), calendar = new DemoCalendar();
  const make = () => new SchedulingService(repo, locks, calendar, messages, messages, [], new SlotHolds(store, 'shared-family-test-secret', clock), clock);
  const service = make();
  const input = (studentId: string, extra = {}) => ({ studentId, slotId: studentId + '-slot', format: 'in_person' as const, ...extra });
  const book = async (studentId: string, actor = family, extra = {}) => { const hold = await service.reserve(actor, input(studentId)); return service.execute(actor, { ...input(studentId), operationId: randomUUID(), action: 'book', contact, holdToken: hold.token, ...extra }); };
  return { state, repo, service, make, messages, calendar, input, book };
}

describe('One guardian cannot attend overlapping meetings for different children', () => {
  it('compares normalized ownership, excludes cancelled/pending/self and permits adjacent appointments', () => {
    const active = { id: 'one', studentId: 'a', ownerEmail: ' FAMILY@EXAMPLE.TEST ', status: 'active', start, end } as Meeting;
    expect(() => assertFamilyTimeAvailable([active], family.email, { start: '2026-12-03T13:05:00-03:00', end }, 'b')).toThrow('FAMILY_TIME_CONFLICT');
    expect(() => assertFamilyTimeAvailable([active], family.email, { start: end, end: '2026-12-03T13:30:00-03:00' }, 'b')).not.toThrow();
    expect(() => assertFamilyTimeAvailable([active], family.email, { start, end }, 'a')).not.toThrow();
    expect(() => assertFamilyTimeAvailable([active], 'other@example.test', { start, end }, 'b')).not.toThrow();
    for (const status of ['cancelled', 'requested', 'rejected'] as const) expect(() => assertFamilyTimeAvailable([{ ...active, status }], family.email, { start, end }, 'b')).not.toThrow();
    expect(familyLocks(' FAMILY@example.test ')).toEqual(familyLocks(family.email)); expect(familyLocks(family.email)[0]).not.toContain(family.email);
  });
  it('blocks the second child with another teacher before a hold, write, event or notice', async () => {
    const { service, repo, book, input, messages, calendar } = setup(); await book('a');
    repo.save.mockClear(); const send = vi.spyOn(messages, 'send'), sync = vi.spyOn(calendar, 'sync');
    await expect(service.reserve({ ...family, sessionId: 'another-session' }, input('b'))).rejects.toMatchObject({ code: 'FAMILY_TIME_CONFLICT', status: 409 });
    expect(repo.save).not.toHaveBeenCalled(); expect(send).not.toHaveBeenCalled(); expect(sync).not.toHaveBeenCalled();
  });
  it('marks only overlapping availability without exposing the other child or contact', async () => {
    const { service, state, book } = setup(); await book('a');
    const slots = await service.availability(family, 'b', 'online');
    expect(slots.find(s => s.id === 'b-slot')).toMatchObject({ available: false, familyConflict: true });
    expect(slots.find(s => s.id === 'b-later')).toMatchObject({ available: true, familyConflict: false });
    expect(JSON.stringify(slots)).not.toContain(family.email);
    expect(JSON.stringify(slots)).not.toContain('Aluno a');
    state.meetings[0].start = state.slots[2].start = '2026-11-29T13:00:00-03:00';
    state.meetings[0].end = state.slots[2].end = '2026-11-29T13:15:00-03:00';
    expect((await service.availability(family, 'b', 'online')).find(s => s.id === 'b-slot')).toMatchObject({ available: false, familyConflict: false });
  });
  it('uses ownership rather than changed delivery contact and blocks partial overlaps across formats', async () => {
    const { service, state, book, input } = setup(); await book('a');
    state.meetings[0].contact.email = 'delivery-only@example.test';
    state.slots.find(s => s.id === 'b-slot')!.start = '2026-12-03T13:10:00-03:00';
    state.slots.find(s => s.id === 'b-slot')!.end = '2026-12-03T13:25:00-03:00';
    await expect(service.reserve(family, input('b', { format: 'online' }))).rejects.toMatchObject({ code: 'FAMILY_TIME_CONFLICT' });
    state.slots.find(s => s.id === 'b-slot')!.start = end;
    state.slots.find(s => s.id === 'b-slot')!.end = '2026-12-03T13:30:00-03:00';
    await expect(service.reserve(family, input('b', { format: 'online' }))).resolves.toHaveProperty('token');
  });
  it('revalidates at commit after another child is booked and preserves the first meeting', async () => {
    const { service, repo, state, book, input } = setup(); const hold = await service.reserve(family, input('b')); const first = await book('a'); repo.save.mockClear();
    await expect(service.execute(family, { ...input('b'), operationId: randomUUID(), action: 'book', contact, holdToken: hold.token })).rejects.toMatchObject({ code: 'FAMILY_TIME_CONFLICT' });
    expect(repo.save).not.toHaveBeenCalled(); expect(state.meetings.filter(m => m.status === 'active').map(m => m.id)).toEqual([first.id]);
  });
  it('serializes simultaneous commits across different children, teachers, sessions and service instances', async () => {
    const { service, make, input, state } = setup();
    const other = make(), actor = { ...family, sessionId: 'second-session' };
    const [a, b] = await Promise.all([service.reserve(family, input('a')), other.reserve(actor, input('b'))]);
    const results = await Promise.allSettled([service.execute(family, { ...input('a'), operationId: randomUUID(), action: 'book', contact, holdToken: a.token }), other.execute(actor, { ...input('b'), operationId: randomUUID(), action: 'book', contact, holdToken: b.token })]);
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1);
    expect(results.find(r => r.status === 'rejected')).toMatchObject({ reason: { code: 'FAMILY_TIME_CONFLICT' } });
    expect(state.meetings.filter(m => m.status === 'active')).toHaveLength(1);
  });
  it('checks the guardian contact when administration books and permits a different family', async () => {
    const { book, service, input } = setup(); await book('a'); const hold = await service.reserve(admin, input('b'));
    await expect(service.execute(admin, { ...input('b'), operationId: randomUUID(), action: 'book', contact, holdToken: hold.token })).rejects.toMatchObject({ code: 'FAMILY_TIME_CONFLICT' });
    await expect(service.execute(admin, { ...input('b'), operationId: randomUUID(), action: 'book', contact: { ...contact, email: 'other@example.test' }, holdToken: hold.token })).resolves.toMatchObject({ ownerEmail: 'other@example.test' });
  });
  it('rejects creation carrying a meeting ID so the client cannot substitute ownership or its lock', async () => {
    const { service, state, repo, book, input } = setup(); const first = await book('a');
    state.meetings.push({ ...first, id: 'foreign', studentId: 'foreign-child', ownerEmail: 'other@example.test' });
    repo.save.mockClear();
    for (const actor of [family, admin]) await expect(service.execute(actor, { ...input('b'), operationId: randomUUID(), action: 'book', meetingId: 'foreign', contact })).rejects.toMatchObject({ code: 'VALIDATION', status: 422 });
    expect(repo.save).not.toHaveBeenCalled();
  });
  it('prevents conflicting rescheduling while allowing cancellation and its later replacement', async () => {
    const { book, service, input, state } = setup(); const first = await book('a'); const hold = await service.reserve(family, input('b', { slotId: 'b-later' }));
    const second = await service.execute(family, { ...input('b', { slotId: 'b-later' }), operationId: randomUUID(), action: 'book', contact, holdToken: hold.token });
    await expect(service.reserve(family, { ...input('b'), meetingId: second.id })).rejects.toMatchObject({ code: 'FAMILY_TIME_CONFLICT' });
    await service.execute(family, { ...input('a'), operationId: randomUUID(), action: 'cancel', meetingId: first.id, expectedRevision: first.revision, contact });
    await expect(service.reserve(family, { ...input('b'), meetingId: second.id })).resolves.toHaveProperty('token');
    expect(state.meetings.find(m => m.id === second.id)?.slotId).toBe('b-later');
  });
  it('blocks conflicting proposals before receipt messages and revalidates proposals at administrative approval', async () => {
    const { service, book, repo } = setup();
    const request = { operationId: randomUUID(), studentId: 'b', start, format: 'in_person', reason: 'Outro horário para esta reunião.', contact };
    const pending = await service.onlineRequests.submit(family, request);
    const active = await book('a'); repo.save.mockClear();
    await expect(service.onlineRequests.review(admin, { operationId: randomUUID(), meetingId: pending.id, requestId: pending.onlineRequest!.id, expectedRevision: pending.revision, decision: 'approve', teacherConfirmed: true, reason: '' })).rejects.toMatchObject({ code: 'FAMILY_TIME_CONFLICT' });
    expect(repo.save).not.toHaveBeenCalled();
    const fresh = setup(); await fresh.book('a'); fresh.repo.save.mockClear();
    const send = vi.spyOn(fresh.messages, 'send');
    await expect(fresh.service.onlineRequests.submit(family, { ...request, operationId: randomUUID() })).rejects.toMatchObject({ code: 'FAMILY_TIME_CONFLICT' });
    expect(fresh.repo.save).not.toHaveBeenCalled(); expect(send).not.toHaveBeenCalled();
    expect(active.status).toBe('active');
  });
});
