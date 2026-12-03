import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { DemoRepository } from '@/lib/demo/repository';
import { findSchedulingStudents, visibleSnapshot } from '@/lib/domain/access';
import { SchedulingService } from '@/lib/domain/scheduling';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { MemoryStore } from '@/lib/auth/store';
import { SlotHolds } from '@/lib/integrations/slot-holds';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import type { Actor } from '@/lib/domain/model';

const guardian: Actor = { email: 'new-family@example.test', role: 'guardian', sessionId: 'new-family' };
const other: Actor = { email: 'other-family@example.test', role: 'guardian', sessionId: 'other-family' };
const admin: Actor = { email: 'admin@example.test', role: 'admin', sessionId: 'admin' };
const contact = { name: 'Responsável de Exemplo', email: guardian.email, phone: '61991234567', whatsappConsent: false };
const slot = { studentId: 'demo-s2', slotId: 'demo-slot-1-0-6', format: 'in_person' as const };
function setup() {
  const repo = new DemoRepository(), snapshot = repo.snapshot.bind(repo), clock = { now: () => new Date('2026-11-19T12:00:00-03:00') };
  vi.spyOn(repo, 'snapshot').mockImplementation(async () => { const s = await snapshot(); s.students.find(s => s.id === slot.studentId)!.guardianEmails = []; return s; });
  const messages = new DemoMessages(), calendar = new DemoCalendar();
  const verifyContact = vi.fn((proof: string | undefined, email: string) => proof === 'valid-proof' && email === guardian.email);
  const service = new SchedulingService(repo, new MemoryLockProvider(), calendar, messages, messages, [], new SlotHolds(new MemoryStore(), 'test-secret', clock), clock, verifyContact);
  return { repo, messages, calendar, service, verifyContact };
}
async function book(service: SchedulingService, actor = guardian, extra: Record<string, unknown> = {}) {
  const hold = await service.reserve(actor, slot);
  return service.execute(actor, { ...slot, action: 'book', operationId: randomUUID(), contact, holdToken: hold.token, ...extra });
}

describe('First scheduling uses the verified PTSC email', () => {
  it('finds an eligible student by part of the name with a minimal DTO, without listing the directory at login', async () => {
    const { repo } = setup(), s = await repo.snapshot(), student = s.students.find(st => st.id === slot.studentId)!;
    expect(visibleSnapshot(guardian, s).students).toEqual([]);
    const found = findSchedulingStudents(guardian, s, student.name);
    expect(found).toHaveLength(1); expect(found[0]).toMatchObject({ id: student.id, teacherId: student.teacherId, teacherName: expect.any(String) });
    expect(Object.keys(found[0]).sort()).toEqual(['campus', 'id', 'name', 'session', 'teacherId', 'teacherName'].sort());
    expect(findSchedulingStudents(guardian, s, student.name.split(' ')[0]).some(row => row.id === student.id)).toBe(true);
    expect(findSchedulingStudents({ ...guardian, role: 'teacher', teacherId: student.teacherId }, s, student.name)).toEqual([]);
  });
  it('releases an unlinked family hold and creates a meeting owned by the verified email without modifying student contacts', async () => {
    const { repo, service } = setup();
    expect((await service.availability(guardian, slot.studentId, slot.format)).some(s => s.id === slot.slotId && s.available)).toBe(true);
    const hold = await service.reserve(guardian, slot); await service.releaseHold(guardian, { studentId: slot.studentId, holdToken: hold.token });
    const meeting = await book(service), visible = visibleSnapshot(guardian, await repo.snapshot());
    expect(meeting.ownerEmail).toBe(guardian.email); expect(meeting.contact.email).toBe(guardian.email);
    expect(visible.meetings.some(m => m.id === meeting.id)).toBe(true);
    expect((await repo.snapshot()).students.find(s => s.id === slot.studentId)!.guardianEmails).toEqual([]);
  });
  it('preserves original ownership and blocks another email from reading or changing the meeting', async () => {
    const { repo, service } = setup(), meeting = await book(service), s = await repo.snapshot();
    expect(visibleSnapshot(other, s).meetings).toEqual([]);
    expect(findSchedulingStudents(other, s, s.students.find(st => st.id === slot.studentId)!.name)).toEqual([]);
    await expect(service.availability(other, slot.studentId, 'online', meeting.id)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(service.execute(other, { ...slot, action: 'cancel', operationId: randomUUID(), meetingId: meeting.id, expectedRevision: meeting.revision, contact: { ...contact, email: other.email } })).rejects.toMatchObject({ code: 'FORBIDDEN' });
    expect((await repo.snapshot()).meetings.find(m => m.id === meeting.id)!.ownerEmail).toBe(guardian.email);
  });
  it('lets administration create a booking without contact OTP while preserving ownership, audit and idempotency', async () => {
    const { repo, service, verifyContact } = setup(), hold = await service.reserve(admin, slot);
    const input = { ...slot, action: 'book', operationId: randomUUID(), contact, holdToken: hold.token };
    const meeting = await service.execute(admin, input);
    expect(meeting).toMatchObject({ ownerEmail: guardian.email, contact: { email: guardian.email }, status: 'active' });
    expect(meeting.history.at(-1)).toMatchObject({ action: 'book', actor: admin.email, actorRole: 'admin' });
    expect(verifyContact).not.toHaveBeenCalled();
    expect((await service.execute(admin, input)).id).toBe(meeting.id);
    const snapshot = await repo.snapshot();
    expect(snapshot.meetings.filter(m => m.studentId === slot.studentId && m.status === 'active')).toHaveLength(1);
    expect(visibleSnapshot(guardian, snapshot).meetings.some(m => m.id === meeting.id)).toBe(true);
    expect(visibleSnapshot(other, snapshot).meetings).toEqual([]);
    expect(snapshot.students.find(s => s.id === slot.studentId)!.guardianEmails).toEqual([]);
  });
  it('still requires contact proof for a guardian using a different email and rejects a client-supplied admin role', async () => {
    const { repo, service, messages, calendar } = setup(), hold = await service.reserve(other, slot);
    const save = vi.spyOn(repo, 'save'), send = vi.spyOn(messages, 'send'), sync = vi.spyOn(calendar, 'sync');
    const input = { ...slot, action: 'book', operationId: randomUUID(), contact, holdToken: hold.token };
    await expect(service.execute(other, input)).rejects.toMatchObject({ code: 'VERIFY_EMAIL' });
    await expect(service.execute(other, { ...input, actorRole: 'admin' })).rejects.toMatchObject({ code: 'VALIDATION' });
    for (const spy of [save, send, sync]) expect(spy).not.toHaveBeenCalled();
  });
  it('does not waive proof when administration changes the contact of an existing meeting', async () => {
    const { repo, service } = setup(), meeting = await book(service);
    const save = vi.spyOn(repo, 'save');
    await expect(service.execute(admin, { ...slot, action: 'cancel', operationId: randomUUID(), meetingId: meeting.id, expectedRevision: meeting.revision, contact: { ...contact, email: other.email } })).rejects.toMatchObject({ code: 'VERIFY_EMAIL' });
    expect(save).not.toHaveBeenCalled();
  });
  it('keeps hold, duplicate, contact validation and teacher restrictions for administrative bookings', async () => {
    const { service } = setup();
    const input = { ...slot, action: 'book', operationId: randomUUID(), contact };
    await expect(service.execute(admin, input)).rejects.toMatchObject({ code: 'HOLD_EXPIRED' });
    await expect(service.execute(admin, { ...input, contact: { ...contact, email: 'invalid' } })).rejects.toMatchObject({ code: 'VALIDATION' });
    await expect(service.execute({ ...admin, role: 'teacher', teacherId: 'demo-t2' }, input)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await book(service, admin);
    await expect(service.reserve(admin, slot)).rejects.toMatchObject({ code: 'DUPLICATE' });
  });
  it('allows an initial online proposal and approval without a student-board email link', async () => {
    const { repo, service, messages, calendar } = setup(), send = vi.spyOn(messages, 'send'), sync = vi.spyOn(calendar, 'sync');
    const pending = await service.onlineRequests.submit(guardian, { operationId: randomUUID(), studentId: slot.studentId, start: '2026-12-01T19:00:00-03:00', reason: 'Solicitação de horário online.', contact });
    expect(pending).toMatchObject({ ownerEmail: guardian.email, status: 'requested' });
    expect(send).toHaveBeenCalledTimes(1); expect(pending.deliveries[0].templateId).toBe('T13'); expect(sync).not.toHaveBeenCalled();
    const approved = await service.onlineRequests.review(admin, { operationId: randomUUID(), meetingId: pending.id, requestId: pending.onlineRequest!.id, expectedRevision: pending.revision, decision: 'approve', teacherConfirmed: true, reason: 'Jornada confirmada.' });
    expect(approved).toMatchObject({ ownerEmail: guardian.email, status: 'active' });
    expect(visibleSnapshot(other, await repo.snapshot()).meetings).toEqual([]);
  });
  it('does not let a new email propose an extension for someone else’s active meeting', async () => {
    const { service } = setup(); await book(service);
    await expect(service.onlineRequests.submit(other, { operationId: randomUUID(), studentId: slot.studentId, start: '2026-12-01T19:00:00-03:00', reason: 'Outro horário solicitado.', contact: { ...contact, email: other.email } })).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });
  it('keeps first-selection priority across different emails without a pre-existing link', async () => {
    const { service } = setup(); await service.reserve(guardian, slot);
    await expect(service.reserve(other, slot)).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
  });
  it('includes IATE in first lookup while blocking a Park Way physical slot on Tuesday', async () => {
    const { repo, service, calendar, messages } = setup(), s = await repo.snapshot(), iate = s.students.find(st => st.campus === 'IATE')!;
    expect(findSchedulingStudents(guardian, s, iate.name).some(st => st.id === iate.id)).toBe(true);
    const save = vi.spyOn(repo, 'save'), send = vi.spyOn(messages, 'send'), sync = vi.spyOn(calendar, 'sync');
    await expect(service.reserve(guardian, { ...slot, studentId: iate.id })).rejects.toMatchObject({ code: 'UNAVAILABLE' });
    for (const spy of [save, send, sync]) expect(spy).not.toHaveBeenCalled();
  });
});
