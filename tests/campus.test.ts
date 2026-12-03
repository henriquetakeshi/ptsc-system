import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { DemoRepository } from '@/lib/demo/repository';
import { MemoryStore } from '@/lib/auth/store';
import { findSchedulingStudents, visibleSnapshot } from '@/lib/domain/access';
import { type Actor } from '@/lib/domain/model';
import { SchedulingService } from '@/lib/domain/scheduling';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { SlotHolds } from '@/lib/integrations/slot-holds';
import { decodeRecord, encodeRecord } from '@/lib/integrations/monday-record';
import { teacherAvailabilitySlots } from '@/lib/domain/teacher-availability';

const family: Actor = { email: 'familia@example.test', role: 'guardian', sessionId: 'scope-family' };
const other: Actor = { email: 'other@example.test', role: 'guardian', sessionId: 'scope-other' };
const admin: Actor = { email: 'admin@example.test', role: 'admin', sessionId: 'scope-admin' };
const contact = { name: 'Marina de Exemplo', email: family.email, phone: '61991234567', whatsappConsent: false };
const studentId = 'demo-iate-student';
function setup() {
  const repo = new DemoRepository(), clock = { now: () => new Date('2026-11-19T12:00:00-03:00') };
  const calendar = new DemoCalendar(), messages = new DemoMessages(), holds = new SlotHolds(new MemoryStore(), 'campus-test-secret', clock);
  const service = new SchedulingService(repo, new MemoryLockProvider(), calendar, messages, messages, [admin.email], holds, clock, () => true);
  return { repo, calendar, messages, holds, service, clock };
}
async function book(service: SchedulingService, actor = family, format: 'in_person' | 'online' = 'in_person', date = '2026-12-01') {
  const slots = await service.availability(actor, studentId, format), slot = slots.find(s => s.start.startsWith(date) && s.available)!;
  const input = { studentId, slotId: slot.id, format }, hold = await service.reserve(actor, input);
  return service.execute(actor, { ...input, action: 'book', operationId: randomUUID(), holdToken: hold.token, contact: { ...contact, email: actor.email } });
}

describe('Both academic campuses with explicit physical locations', () => {
  it('distinguishes homonyms by official ID, unit and main teacher, with minimal search data', async () => {
    const { repo } = setup(), s = await repo.snapshot(), rows = findSchedulingStudents(admin, s, 'Ana');
    expect(rows).toHaveLength(3);
    expect(new Set(rows.map(r => r.id)).size).toBe(3);
    expect(new Set(rows.map(r => r.campus))).toEqual(new Set(['IATE', 'Park Way']));
    expect(rows.find(r => r.id === studentId)?.teacherId).toBe('demo-t2');
    expect(rows.every(r => Object.keys(r).sort().join(',') === 'campus,id,name,session,teacherId,teacherName')).toBe(true);
  });
  it.each([family, admin])('offers IATE and online to $role without using a Park Way physical slot', async actor => {
    const { service, repo, holds } = setup(), acquire = vi.spyOn(holds, 'reserve');
    const slots = await service.availability(actor, studentId, 'in_person');
    expect(slots.some(s => s.inPersonCampus === 'IATE')).toBe(true);
    expect(slots.filter(s => !s.start.startsWith('2026-12-04')).every(s => s.inPersonCampus === 'IATE')).toBe(true);
    await expect(service.reserve(actor, { studentId, slotId: 'demo-slot-1-0-6', format: 'in_person' })).rejects.toMatchObject({ code: 'UNAVAILABLE' });
    expect(acquire).not.toHaveBeenCalled(); expect((await repo.snapshot()).meetings.some(m => m.studentId === studentId)).toBe(false);
    expect((await service.availability(actor, studentId, 'online')).some(s => s.inPersonCampus === 'Park Way')).toBe(true);
  });
  it('books, changes format, reschedules and cancels, preserving unit, identity, ownership and history', async () => {
    const { service, repo, calendar } = setup(), sync = vi.spyOn(calendar, 'sync');
    let m = await book(service);
    expect(m).toMatchObject({ campus: 'IATE', venueCampus: 'IATE', teacherId: 'demo-t2', ownerEmail: family.email, calendarState: 'not_needed' });
    expect(m.deliveries.find(d => d.recipient === 'guardian')?.text).toContain('Unidade IATE');
    const input = () => ({ studentId, meetingId: m.id, expectedRevision: m.revision, contact });
    m = await service.execute(family, { ...input(), action: 'format', format: 'online', operationId: randomUUID() });
    expect(m.venueCampus).toBeUndefined(); expect(m.calendarState).toBe('demo'); expect(sync).toHaveBeenCalled();
    const slot = (await service.availability(family, studentId, 'online', m.id)).find(s => s.start.startsWith('2026-12-03') && s.available)!;
    const hold = await service.reserve(family, { studentId, meetingId: m.id, slotId: slot.id, format: 'online' });
    m = await service.execute(family, { ...input(), action: 'reschedule', slotId: slot.id, format: 'online', holdToken: hold.token, operationId: randomUUID() });
    expect(m.start).toBe(slot.start); expect(m.campus).toBe('IATE');
    m = await service.execute(family, { ...input(), action: 'cancel', format: 'online', operationId: randomUUID() });
    expect(m.status).toBe('cancelled'); expect(m.history).toHaveLength(4); expect(m.history[1].previous).toMatchObject({ campus: 'IATE', venueCampus: 'IATE' });
    expect((await repo.snapshot()).meetings.filter(r => r.id === m.id)).toHaveLength(1);
    expect((await service.availability(family, studentId, 'online')).find(s => s.id === slot.id)?.available).toBe(true);
    const ids = Array.from({ length: 16 }, (_, i) => 'part'+i), encoded = encodeRecord(m, ids);
    expect(decodeRecord(ids.map(id => encoded[id].text))).toEqual(m);
  });
  it('uses Park Way as the physical venue for an IATE student on Friday', async () => {
    const { service } = setup(), m = await book(service, family, 'in_person', '2026-12-04');
    expect(m).toMatchObject({ campus: 'IATE', venueCampus: 'Park Way' });
    expect(m.deliveries.find(d => d.recipient === 'guardian')?.text).toContain('Espaço físico da Joyful Village');
    expect(m.deliveries.find(d => d.recipient === 'guardian')?.text).not.toContain('Local: Unidade IATE');
  });
  it('shares teacher locks, holds and real occupancy across campuses and formats', async () => {
    const { service } = setup(), slot = (await service.availability(family, studentId, 'in_person')).find(s => s.inPersonCampus === 'IATE')!;
    const pw = { studentId: 'demo-s2', slotId: slot.id, format: 'online' as const }, hold = await service.reserve(other, pw);
    await expect(service.reserve(family, { studentId, slotId: slot.id, format: 'in_person' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    await service.execute(other, { ...pw, action: 'book', operationId: randomUUID(), holdToken: hold.token, contact: { ...contact, email: other.email } });
    expect((await service.availability(family, studentId, 'in_person')).find(s => s.id === slot.id)?.available).toBe(false);
    await expect(service.reserve(family, { studentId, slotId: slot.id, format: 'in_person' })).rejects.toMatchObject({ code: 'CONFLICT' });
  });
  it('shows a family only its own IATE meetings and keeps teacher access read-only and minimal', async () => {
    const { service, repo } = setup(), m = await book(service), s = await repo.snapshot();
    expect(visibleSnapshot(family, s).meetings.some(r => r.id === m.id)).toBe(true);
    expect(visibleSnapshot(other, s).meetings.some(r => r.id === m.id)).toBe(false);
    expect(findSchedulingStudents(other, s, 'Ana').some(r => r.id === studentId)).toBe(false);
    await expect(service.availability(other, studentId, 'online', m.id)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    const teacher: Actor = { email: 'teacher.oliver@example.test', role: 'teacher', teacherId: 'demo-t2', sessionId: 'teacher' };
    const view = visibleSnapshot(teacher, s).meetings.find(r => r.id === m.id)!;
    expect(view).toMatchObject({ campus: 'IATE', venueCampus: 'IATE' }); expect(view).not.toHaveProperty('contact');
    await expect(service.execute(teacher, { studentId, action: 'cancel', meetingId: m.id, format: m.format, contact, operationId: randomUUID() })).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });
  it('supports IATE online requests and approval without pre-link or transferring another owner', async () => {
    const { service, repo } = setup(), original = await book(service);
    let m = await service.onlineRequests.submit(family, { operationId: randomUUID(), studentId, start: '2026-12-01T19:00:00-03:00', reason: 'Horário solicitado pela família.', contact });
    expect(m.start).toBe(original.start); expect(m.venueCampus).toBe('IATE');
    const review = { operationId: randomUUID(), meetingId: m.id, requestId: m.onlineRequest!.id, expectedRevision: m.revision, decision: 'approve', teacherConfirmed: true, reason: '' };
    await expect(service.onlineRequests.review(other, review)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    m = await service.onlineRequests.review(admin, review);
    expect(m).toMatchObject({ campus: 'IATE', format: 'online', ownerEmail: family.email, status: 'active' }); expect(m.venueCampus).toBeUndefined();
    expect(m.history.at(-1)?.previous?.venueCampus).toBe('IATE');
    expect((await repo.snapshot()).meetings.filter(r => r.studentId === studentId)).toHaveLength(1);
  });
  it('revalidates a changed academic campus under the reservation lock', async () => {
    const { repo, service, holds } = setup(), original = repo.snapshot.bind(repo); let reads = 0;
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => { const s = await original(); if (++reads > 1) s.students.find(st => st.id === 'demo-s2')!.campus = 'IATE'; return s; });
    const acquire = vi.spyOn(holds, 'reserve');
    await expect(service.reserve(family, { studentId: 'demo-s2', slotId: 'demo-slot-1-0-6', format: 'online' })).rejects.toMatchObject({ code: 'STALE' });
    expect(acquire).not.toHaveBeenCalled();
  });
  it('never substitutes an assistant for an unassigned main teacher', async () => {
    const { repo, service } = setup(), original = repo.snapshot.bind(repo);
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => { const s = await original(); s.students.find(st => st.id === studentId)!.teacherId = ''; return s; });
    await expect(service.availability(family, studentId, 'online')).rejects.toMatchObject({ code: 'TEACHER_UNASSIGNED' });
    expect((await original()).meetings.some(m => m.studentId === studentId)).toBe(false);
  });
  it('revalidates the two-hour boundary at commit even with a valid five-minute IATE hold', async () => {
    const { service, repo, clock } = setup(), slot = (await service.availability(family, studentId, 'in_person')).find(s => s.inPersonCampus === 'IATE')!;
    let now = +new Date(slot.start) - 120 * 60000; clock.now = () => new Date(now);
    const hold = await service.reserve(family, { studentId, slotId: slot.id, format: 'in_person' }); now++;
    await expect(service.execute(family, { studentId, slotId: slot.id, action: 'book', format: 'in_person', operationId: randomUUID(), holdToken: hold.token, contact })).rejects.toMatchObject({ code: 'PAST_OR_SAME_DAY' });
    expect((await repo.snapshot()).meetings.some(m => m.studentId === studentId)).toBe(false);
  });
  it('preserves an existing online appointment between new IATE grid starts and blocks both overlapping offers', async () => {
    const { service, repo } = setup(), pw = { studentId: 'demo-s2', slotId: 'demo-slot-1-0-0', format: 'online' as const };
    const hold = await service.reserve(other, pw);
    const m = await service.execute(other, { ...pw, action: 'book', operationId: randomUUID(), holdToken: hold.token, contact: { ...contact, email: other.email } });
    const original = repo.snapshot.bind(repo), extra = teacherAvailabilitySlots([{ teacherId: 'demo-t2', inPersonSessions: [], inPersonIateSessions: ['TTHM'], inPersonObservations: '', onlineSessions: [], onlineIateSessions: ['TTHM'], onlineObservations: '' }], { dates: ['2026-12-01'], campusWindows: [{ teacherId: 'demo-t2', campus: 'IATE', period: 'TTHM', date: '2026-12-01', startMinutes: 480, endMinutes: 615 }] });
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => { const s = await original(); return { ...s, slots: [...s.slots, ...extra] }; });
    const offers = await service.availability(family, studentId, 'in_person');
    for (const start of ['2026-12-01T12:20:00.000Z', '2026-12-01T12:40:00.000Z']) expect(offers.find(s => s.start === start)?.available).toBe(false);
    expect((await original()).meetings.find(r => r.id === m.id)?.start).toBe('2026-12-01T12:30:00.000Z');
  });
  it('blocks regular offers and a new online request on a confirmed teacher absence without writing', async () => {
    const { service, repo } = setup(), original = repo.snapshot.bind(repo);
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => ({ ...await original(), unavailableDates: [{ teacherId: 'demo-t2', date: '2026-12-03' }] }));
    const save = vi.spyOn(repo, 'save'), offers = await service.availability(family, studentId, 'online');
    expect(offers.filter(s => s.start.startsWith('2026-12-03')).every(s => !s.available)).toBe(true);
    await expect(service.onlineRequests.submit(family, { operationId: randomUUID(), studentId, start: '2026-12-03T19:00:00-03:00', reason: 'Solicitação de horário fora da grade.', contact })).rejects.toMatchObject({ code: 'UNAVAILABLE' });
    expect(save).not.toHaveBeenCalled();
  });
  it('rejects approval of a pending online request after an absence is confirmed, preserving the proposal', async () => {
    const { service, repo } = setup(), proposal = await service.onlineRequests.submit(family, { operationId: randomUUID(), studentId, start: '2026-12-03T19:00:00-03:00', reason: 'Solicitação de horário fora da grade.', contact });
    const original = repo.snapshot.bind(repo);
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => ({ ...await original(), unavailableDates: [{ teacherId: 'demo-t2', date: '2026-12-03' }] }));
    const save = vi.spyOn(repo, 'save');
    await expect(service.onlineRequests.review(admin, { operationId: randomUUID(), meetingId: proposal.id, requestId: proposal.onlineRequest!.id, expectedRevision: proposal.revision, decision: 'approve', teacherConfirmed: true, reason: '' })).rejects.toMatchObject({ code: 'UNAVAILABLE' });
    expect(save).not.toHaveBeenCalled(); expect((await original()).meetings.find(m => m.id === proposal.id)?.onlineRequest?.status).toBe('pending');
  });
});
