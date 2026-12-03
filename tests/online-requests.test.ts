import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { MemoryStore } from '@/lib/auth/store';
import { DemoRepository } from '@/lib/demo/repository';
import { visibleSnapshot } from '@/lib/domain/access';
import { DomainError, type Actor } from '@/lib/domain/model';
import { SchedulingService } from '@/lib/domain/scheduling';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { decodeRecord, encodeRecord } from '@/lib/integrations/monday-record';
import { SlotHolds } from '@/lib/integrations/slot-holds';

const family: Actor = { email: 'familia@example.test', role: 'guardian', sessionId: 'family' };
const other: Actor = { email: 'semreuniao@example.test', role: 'guardian', sessionId: 'other' };
const admin: Actor = { email: 'admin@example.test', role: 'admin', sessionId: 'admin' };
const teacher: Actor = { email: 'teacher.oliver@example.test', role: 'teacher', teacherId: 'demo-t2', sessionId: 'teacher' };
const contact = { name: 'Marina de Exemplo', email: family.email, phone: '61991234567', whatsappConsent: false };
function setup() {
  const repo = new DemoRepository(), clock = { now: () => new Date('2026-11-18T15:00:00-03:00') }, holds = new SlotHolds(new MemoryStore(), 'request-test-secret', clock), calendar = new DemoCalendar(), messages = new DemoMessages();
  const service = new SchedulingService(repo, new MemoryLockProvider(), calendar, messages, messages, [admin.email], holds, clock);
  const request = (extra: Record<string, unknown> = {}) => ({ operationId: randomUUID(), studentId: 'demo-s2', start: '2026-12-01T19:00:00-03:00', reason: 'Precisamos de um horário após o trabalho.', contact, ...extra });
  const review = (meetingId: string, requestId: string, expectedRevision: number, extra: Record<string, unknown> = {}) => ({ operationId: randomUUID(), meetingId, requestId, expectedRevision, decision: 'approve', teacherConfirmed: true, reason: 'Disponibilidade conferida diretamente com o professor.', ...extra });
  return { repo, holds, calendar, messages, service, request, review };
}

describe('Online exceptions require administrative review', () => {
  it.each([['demo-s2', '2026-12-01T13:00:00-03:00', 'Park Way'], ['demo-iate-student', '2026-12-01T13:00:00-03:00', 'IATE'], ['demo-iate-student', '2026-12-04T13:00:00-03:00', 'Park Way']])('approves an in-person request only after review with the correct venue: %s %s', async (studentId, start, venueCampus) => {
    const { service, request, review, calendar, messages } = setup(), sync = vi.spyOn(calendar, 'sync'), send = vi.spyOn(messages, 'send');
    const pending = await service.onlineRequests.submit(family, request({ studentId, start, format: 'in_person' }));
    expect(pending).toMatchObject({ status: 'requested', format: 'in_person', onlineRequest: { format: 'in_person', venueCampus, status: 'pending' } });
    expect(sync).not.toHaveBeenCalled();
    expect(send.mock.calls.every(([d]) => !d.text.includes('Modalidade: Online'))).toBe(true);
    const columns = Array.from({ length: 16 }, (_, i) => `physical-${i}`), encoded = encodeRecord(pending, columns);
    expect(decodeRecord(columns.map(id => encoded[id].text)).onlineRequest).toEqual(pending.onlineRequest);
    const approved = await service.onlineRequests.review(admin, review(pending.id, pending.onlineRequest!.id, pending.revision));
    expect(approved).toMatchObject({ id: pending.id, format: 'in_person', venueCampus, status: 'active', calendarState: 'not_needed' });
    expect(sync).not.toHaveBeenCalled();
    const approvalMessages = send.mock.calls.map(([d]) => d).filter(d => d.channel === 'email' && ['T15', 'T16'].includes(d.templateId ?? ''));
    expect(approvalMessages).toHaveLength(2);
    expect(approvalMessages.every(d => !d.text.includes('meet.google.com') && !d.text.includes('See you online'))).toBe(true);
    expect(approvalMessages.find(d => d.language === 'pt')?.text).toContain('Modalidade: Presencial');
    const offered = (await service.availability(family, studentId, 'in_person', approved.id)).find(s => s.id === approved.slotId);
    expect(offered).toMatchObject({ available: true, studentId, inPersonCampus: venueCampus, formats: ['in_person'] });
    expect((await service.availability(family, studentId, 'online', approved.id)).some(s => s.id === approved.slotId)).toBe(false);
  });
  it('preserves the existing online booking until an in-person proposal is approved and then cleans up Calendar', async () => {
    const { service, request, review, repo, calendar } = setup(), sync = vi.spyOn(calendar, 'sync');
    const first = await service.onlineRequests.submit(family, request());
    const active = await service.onlineRequests.review(admin, review(first.id, first.onlineRequest!.id, first.revision));
    const pending = await service.onlineRequests.submit(family, request({ start: '2026-12-02T13:00:00-03:00', format: 'in_person' }));
    expect(pending).toMatchObject({ format: 'online', start: active.start, onlineRequest: { format: 'in_person', status: 'pending' } });
    const approved = await service.onlineRequests.review(admin, review(pending.id, pending.onlineRequest!.id, pending.revision));
    expect(approved).toMatchObject({ id: active.id, format: 'in_person', venueCampus: 'Park Way', status: 'active' });
    expect(sync).toHaveBeenCalledTimes(2);
    expect((await repo.snapshot()).meetings.filter(m => m.studentId === approved.studentId && m.status === 'active')).toHaveLength(1);
  });
  it('uses the latest operation after refusal so cancellation still removes the online appointment', async () => {
    const { service, request, review, calendar, repo } = setup(), sync = vi.spyOn(calendar, 'sync');
    const pending = await service.onlineRequests.submit(family, request());
    const approved = await service.onlineRequests.review(admin, review(pending.id, pending.onlineRequest!.id, pending.revision));
    const next = await service.onlineRequests.submit(family, request());
    const rejected = await service.onlineRequests.review(admin, review(next.id, next.onlineRequest!.id, next.revision, { decision: 'reject', teacherConfirmed: false }));
    expect(rejected.status).toBe('active'); expect(rejected.start).toBe(approved.start);
    const cancellationId = randomUUID();
    // An approved extra slot is online-only; use cancellation to verify cleanup after refusal.
    const cancelled = await service.execute(family, { operationId: cancellationId, action: 'cancel', studentId: rejected.studentId, meetingId: rejected.id, expectedRevision: rejected.revision, format: 'online', contact });
    expect(cancelled.status).toBe('cancelled'); expect(cancelled.calendarState).toBe('demo');
    expect(cancelled.integrationOperationId).toBe(cancellationId);
    expect(sync).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'cancelled' }), expect.any(Object), expect.any(Object), []);
    expect(cancelled.deliveries.filter(d => d.id.startsWith(cancellationId)).every(d => d.state === 'demo')).toBe(true);
    expect((await repo.snapshot()).meetings.find(m => m.id === cancelled.id)?.onlineRequest?.status).toBe('rejected');
  });
  it('persists an idempotent proposal and sends receipt templates without holding time or creating Calendar events', async () => {
    const { repo, holds, calendar, messages, service, request } = setup(), sync = vi.spyOn(calendar, 'sync'), send = vi.spyOn(messages, 'send'), hold = vi.spyOn(holds, 'reserve'), input = request();
    const m = await service.onlineRequests.submit(family, input);
    expect(m).toMatchObject({ status: 'requested', format: 'online', calendarState: 'not_needed', onlineRequest: { status: 'pending', requestedBy: family.email } });
    expect(+new Date(m.end) - +new Date(m.start)).toBe(15 * 60000);
    expect((await service.onlineRequests.submit(family, input)).id).toBe(m.id);
    expect((await repo.snapshot()).meetings.filter(row => row.status === 'requested')).toHaveLength(1);
    expect(sync).not.toHaveBeenCalled(); expect(hold).not.toHaveBeenCalled();
    expect(send.mock.calls.map(([d]) => d.templateId)).toEqual(['T13', 'T14']);
    expect(send.mock.calls.every(([d]) => d.recipient !== 'teacher')).toBe(true);
    await expect(service.onlineRequests.submit(family, { ...input, reason: 'Outro motivo.' })).rejects.toMatchObject({ code: 'IDEMPOTENCY_CONFLICT' });
  });
  it('requires verified contact and guardian role without a prior student-board email relationship', async () => {
    const { service, request, repo } = setup();
    await expect(service.onlineRequests.submit(other, request())).rejects.toMatchObject({ code: 'VERIFY_EMAIL' });
    await expect(service.onlineRequests.submit(teacher, request())).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(service.onlineRequests.submit(family, request({ contact: { ...contact, email: 'unverified@example.test' } }))).rejects.toMatchObject({ code: 'VERIFY_EMAIL' });
    const snapshot = await repo.snapshot(); snapshot.students.find(s => s.id === 'demo-s2')!.guardianEmails = [];
    vi.spyOn(repo, 'snapshot').mockResolvedValue(snapshot);
    expect(await service.onlineRequests.submit(family, request())).toMatchObject({ ownerEmail: family.email, status: 'requested' });
  });
  it('rejects extra approval fields, invalid formats, dates outside the campaign and fractional-minute starts', async () => {
    const { service, request } = setup();
    await expect(service.onlineRequests.submit(family, request({ approved: true }))).rejects.toMatchObject({ code: 'VALIDATION' });
    await expect(service.onlineRequests.submit(family, request({ format: 'unknown' }))).rejects.toMatchObject({ code: 'VALIDATION' });
    for (const start of ['2026-11-30T19:00:00-03:00', '2026-12-05T09:30:00-03:00', '2026-12-04T23:50:00-03:00', '2026-12-01T19:00:01-03:00']) await expect(service.onlineRequests.submit(family, request({ start }))).rejects.toMatchObject({ code: 'REQUEST_TIME' });
  });
  it('allows one pending request per student and prevents approval by families or teachers', async () => {
    const { service, request, review } = setup(), m = await service.onlineRequests.submit(family, request());
    await expect(service.onlineRequests.submit(family, request())).rejects.toMatchObject({ code: 'REQUEST_PENDING' });
    const input = review(m.id, m.onlineRequest!.id, m.revision);
    await expect(service.onlineRequests.review(family, input)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(service.onlineRequests.review(teacher, input)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(service.onlineRequests.review(admin, { ...input, teacherConfirmed: false })).rejects.toMatchObject({ code: 'TEACHER_CONFIRMATION' });
    await expect(service.onlineRequests.review(admin, { ...input, expectedRevision: 99 })).rejects.toMatchObject({ code: 'STALE' });
  });
  it('approves in the same item, records the reviewer and sends only once on retry', async () => {
    const { service, request, review, calendar, messages, repo } = setup(), sync = vi.spyOn(calendar, 'sync'), send = vi.spyOn(messages, 'send');
    const pending = await service.onlineRequests.submit(family, request()), input = review(pending.id, pending.onlineRequest!.id, pending.revision);
    const approved = await service.onlineRequests.review(admin, input), sends = send.mock.calls.length;
    expect(approved).toMatchObject({ id: pending.id, status: 'active', format: 'online', calendarState: 'demo', onlineRequest: { status: 'approved', reviewedBy: admin.email } });
    expect(approved.history.at(-1)?.action).toBe('book'); expect(sync).toHaveBeenCalledTimes(1); expect(sends).toBeGreaterThan(0);
    await service.onlineRequests.review(admin, input);
    expect(send).toHaveBeenCalledTimes(sends); expect(sync).toHaveBeenCalledTimes(1);
    expect((await repo.snapshot()).meetings.filter(m => m.studentId === 'demo-s2' && m.status === 'active')).toHaveLength(1);
    const slots = await service.availability(family, 'demo-s2', 'online', approved.id);
    expect(slots.find(s => s.id === approved.slotId)).toMatchObject({ studentId: 'demo-s2', available: true, formats: ['online'] });
    expect((await service.availability(other, 'demo-s5', 'online')).some(s => s.id === approved.slotId)).toBe(false);
    await expect(service.reserve(other, { studentId: 'demo-s5', slotId: approved.slotId, format: 'online' })).rejects.toMatchObject({ code: 'UNAVAILABLE' });
    const columns = Array.from({ length: 16 }, (_, i) => 'part-' + i), chunks = encodeRecord(approved, columns);
    expect(decodeRecord(columns.map(id => chunks[id].text))).toEqual(approved);
  });
  it('rejects a proposal with a refusal message and no Calendar event', async () => {
    const { service, request, review, calendar, messages } = setup(), sync = vi.spyOn(calendar, 'sync'), send = vi.spyOn(messages, 'send');
    const m = await service.onlineRequests.submit(family, request());
    const rejected = await service.onlineRequests.review(admin, review(m.id, m.onlineRequest!.id, m.revision, { decision: 'reject', teacherConfirmed: false, reason: 'Professor indisponível.' }));
    expect(rejected).toMatchObject({ status: 'rejected', onlineRequest: { status: 'rejected', decisionReason: 'Professor indisponível.' } });
    expect(sync).not.toHaveBeenCalled(); expect(send.mock.calls.map(([d]) => d.templateId)).toEqual(['T13', 'T14', 'T17']);
  });
  it.each(['approve', 'reject'] as const)('preserves an existing booking until review: %s', async decision => {
    const { service, request, review, repo } = setup(), before = (await repo.snapshot()).meetings.find(m => m.id === 'demo-m1')!;
    const pending = await service.onlineRequests.submit(family, request({ studentId: before.studentId }));
    expect(pending).toMatchObject({ id: before.id, status: 'active', start: before.start, end: before.end, slotId: before.slotId, format: before.format });
    const result = await service.onlineRequests.review(admin, review(pending.id, pending.onlineRequest!.id, pending.revision, { decision }));
    expect(result.id).toBe(before.id);
    if (decision === 'approve') { expect(result.start).toBe('2026-12-01T22:00:00.000Z'); expect(result.format).toBe('online'); expect(result.history.at(-1)?.action).toBe('reschedule'); }
    else expect(result).toMatchObject({ start: before.start, end: before.end, format: before.format, status: 'active' });
  });
  it.each([['19:19', true], ['19:20', false]])('checks the five-minute break at %s before approval', async (time, conflict) => {
    const { service, request, review } = setup(), first = await service.onlineRequests.submit(family, request());
    await service.onlineRequests.review(admin, review(first.id, first.onlineRequest!.id, first.revision));
    const pending = await service.onlineRequests.submit(other, request({ studentId: 'demo-s5', start: `2026-12-01T${time}:00-03:00`, contact: { ...contact, email: other.email } }));
    const result = service.onlineRequests.review(admin, review(pending.id, pending.onlineRequest!.id, pending.revision));
    if (conflict) await expect(result).rejects.toMatchObject({ code: 'CONFLICT' }); else expect((await result).status).toBe('active');
  });
  it('respects an earlier temporary selection and retries safely after a write failure', async () => {
    const { service, request, review, holds, repo } = setup(), pending = await service.onlineRequests.submit(family, request());
    await holds.reserve(other, 'demo-s5', { id: 'competing', teacherId: 'demo-t2', start: pending.start, end: pending.end, enabled: true, formats: ['online'] });
    const input = review(pending.id, pending.onlineRequest!.id, pending.revision);
    await expect(service.onlineRequests.review(admin, input)).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    await holds.clearStudent('demo-s5', 'demo-t2');
    vi.spyOn(repo, 'save').mockRejectedValueOnce(new DomainError('MONDAY_UNAVAILABLE', 503));
    await expect(service.onlineRequests.review(admin, input)).rejects.toMatchObject({ code: 'MONDAY_UNAVAILABLE' });
    expect((await repo.snapshot()).meetings.find(m => m.id === pending.id)?.status).toBe('requested');
    expect((await service.onlineRequests.review(admin, input)).status).toBe('active');
  });
  it('does not leak pending proposals, audit or family contact through the teacher projection', async () => {
    const { service, request, repo } = setup(), pending = await service.onlineRequests.submit(family, request());
    const visible = visibleSnapshot(teacher, await repo.snapshot());
    expect(visible.meetings.some(m => m.id === pending.id)).toBe(false);
    expect(JSON.stringify(visible)).not.toContain(contact.email);
    expect(JSON.stringify(visible)).not.toContain('onlineRequest');
  });
});
