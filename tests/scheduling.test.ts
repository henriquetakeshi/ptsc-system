import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { DemoRepository } from '@/lib/demo/repository';
import { SchedulingService } from '@/lib/domain/scheduling';
import { visibleSnapshot } from '@/lib/domain/access';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import { DomainError, type Actor, type CalendarService, type Meeting, type MessageService } from '@/lib/domain/model';
import { decodeRecord, encodeRecord } from '@/lib/integrations/monday-record';
import { contactSchema, normalizeName, phoneSchema } from '@/lib/domain/validation';
import { operationSchema } from '@/lib/domain/validation';
import { MemoryStore } from '@/lib/auth/store';
import { SlotHolds } from '@/lib/integrations/slot-holds';
const guardian: Actor = { email: 'familia@example.test', role: 'guardian', sessionId: 'g1' }, admin: Actor = { email: 'admin@example.test', role: 'admin', sessionId: 'a1' }, teacher: Actor = { email: 'teacher.clara@example.test', role: 'teacher', teacherId: 'demo-t1', sessionId: 't1' };
const clock = { now: () => new Date('2026-11-13T10:59:00Z') };
const contact = { name: 'marina DE exemplo', email: guardian.email, phone: '(61) 99123-4567', whatsappConsent: true };
function setup(calendar: CalendarService = new DemoCalendar()) { const repo = new DemoRepository(), messages = new DemoMessages(); return { repo, messages, service: new SchedulingService(repo, new MemoryLockProvider(), calendar, messages, messages, [admin.email], new SlotHolds(new MemoryStore(), 'test-hold-secret', clock), clock) }; }
function op(extra: Record<string, unknown> = {}) { return { operationId: randomUUID(), action: 'book', studentId: 'demo-s2', slotId: 'demo-slot-1-1-6', format: 'online', contact, ...extra }; }
// Business-rule scenarios select a slot through the same reservation step as the UI.
async function commit(service: SchedulingService, actor: Actor, input: unknown) {
  const parsed = operationSchema.safeParse(input);
  if (parsed.success && ['book', 'reschedule'].includes(parsed.data.action) && !(await service.repo.snapshot()).meetings.some(m => m.history.some(h => h.operationId === parsed.data.operationId))) {
    const request = parsed.data;
    const hold = await service.reserve(actor, { studentId: request.studentId, slotId: request.slotId, format: request.format, ...(request.meetingId ? { meetingId: request.meetingId } : {}) });
    return service.execute(actor, { ...request, holdToken: hold.token });
  }
  return service.execute(actor, input);
}
describe('Scheduling rules, permissions and recovery', () => {
  it('persists provider acceptance receipts with the official notification record', async () => {
    const repo = new DemoRepository(), otherMessages = new DemoMessages();
    const email: MessageService = { otp: async () => {}, send: async () => ({ state: 'sent', providerMessageId: 'resend-receipt' }) };
    const service = new SchedulingService(repo, new MemoryLockProvider(), new DemoCalendar(), email, otherMessages, [admin.email], new SlotHolds(new MemoryStore(), 'test-hold-secret', clock), clock);
    const meeting = await commit(service, guardian, op({ format: 'in_person' }));
    const persisted = (await repo.snapshot()).meetings.find(m => m.id === meeting.id)!;
    expect(persisted.deliveries.filter(d => d.channel === 'email').every(d => d.state === 'sent' && d.providerMessageId === 'resend-receipt')).toBe(true);
    const columns = Array.from({ length: 16 }, (_, i) => `record-${i}`), chunks = encodeRecord(persisted, columns);
    expect(decodeRecord(columns.map(id => chunks[id].text)).deliveries).toEqual(persisted.deliveries);
  });
  it('siblings, all sessions, both campuses and homonyms use stable identity', async () => {
    const { repo } = setup(), s = await repo.snapshot();
    expect(new Set(s.students.map(s => s.session)).size).toBe(4); expect(new Set(s.students.map(s => s.campus)).size).toBe(2);
    const visible = visibleSnapshot(guardian, s); expect(visible.students).toHaveLength(3); expect(visible.meetings).toHaveLength(1); expect(visible.students.find(s => s.name === 'Ana Clara Exemplo')?.id).toBe('demo-s1');
    expect(visibleSnapshot({ ...guardian, email: 'empty@example.test' }, s).meetings).toHaveLength(0);
    expect(visibleSnapshot({ ...guardian, email: 'semreuniao@example.test' }, s).students).toHaveLength(1);
  });
  it('books in another session day, never manufactures a Meet or claims delivery', async () => {
    const { service } = setup(); const m = await commit(service, guardian, op()); // TTHA student, Wednesday teacher availability.
    expect(new Date(m.start).getUTCDay()).toBe(3);
    expect(m.contact.name).toBe('Marina de Exemplo'); expect(m.contact.phone).toBe('+5561991234567'); expect(m.meetUrl).toBeUndefined(); expect(m.calendarState).toBe('demo'); expect(m.deliveries).toHaveLength(4); expect(m.deliveries.every(d => d.state === 'demo')).toBe(true);
    expect(m.deliveries.filter(d => d.recipient === 'guardian').every(d => d.language === 'pt')).toBe(true); expect(m.deliveries.filter(d => d.recipient === 'teacher').every(d => d.language === 'en')).toBe(true);
  });
  it('concurrent same student requests yield one active meeting', async () => {
    const { service, repo } = setup(); const results = await Promise.allSettled([commit(service, guardian, op()), commit(service, guardian, op({ slotId: 'demo-slot-1-1-7' }))]);
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1); expect((await repo.snapshot()).meetings.filter(m => m.studentId === 'demo-s2' && m.status === 'active')).toHaveLength(1);
  });
  it('offers eligible Park Way meetings at the single Joyful Village venue', async () => {
    const { service, repo } = setup(), data = await repo.snapshot();
    const student = data.students.find(s => s.id === 'demo-s2')!;
    expect(student.campus).toBe('Park Way');
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => structuredClone(data));
    expect((await service.availability(guardian, student.id, 'in_person')).some(s => s.id === 'demo-slot-1-1-6' && s.available)).toBe(true);
    const meeting = await commit(service, guardian, op({ format: 'in_person' }));
    expect(meeting.deliveries.filter(d => d.language === 'pt').every(d => d.text.includes('Espaço físico da Joyful Village'))).toBe(true);
    expect(meeting.deliveries.filter(d => d.language === 'en').every(d => d.text.includes('Joyful Village premises'))).toBe(true);
    expect(meeting.deliveries.every(d => !d.text.includes('Park Way') && !d.text.includes('IATE'))).toBe(true);
  });
  it('cancels an existing meeting even after its availability was removed from the teacher form', async () => {
    const { service, repo } = setup(), snapshot = repo.snapshot.bind(repo);
    const m = (await snapshot()).meetings[0];
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => ({ ...await snapshot(), slots: [] }));
    const cancelled = await commit(service, guardian, op({ action: 'cancel', studentId: m.studentId, meetingId: m.id, expectedRevision: m.revision }));
    expect(cancelled.status).toBe('cancelled');
    expect(cancelled.start).toBe(m.start);
    expect((await snapshot()).meetings.find(row => row.id === m.id)?.status).toBe('cancelled');
  });
  it.each([10, 19])('overlap or insufficient break across students and formats yields one winner (offset %i)', async offset => {
    const { service, repo } = setup(); const other = { ...guardian, email: 'semreuniao@example.test' };
    const snapshot = repo.snapshot.bind(repo);
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => {
      const data = await snapshot(), first = data.slots.find(s => s.id === 'demo-slot-1-1-4')!, next = data.slots.find(s => s.id === 'demo-slot-1-1-5')!;
      next.start = new Date(+new Date(first.start) + offset * 60000).toISOString();
      next.end = new Date(+new Date(next.start) + 15 * 60000).toISOString();
      return data;
    });
    const results = await Promise.allSettled([commit(service, guardian, op({ slotId: 'demo-slot-1-1-4' })), commit(service, other, op({ studentId: 'demo-s5', slotId: 'demo-slot-1-1-5', format: 'in_person', contact: { ...contact, email: other.email } }))]);
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1); expect(results.find(r => r.status === 'rejected')).toMatchObject({ reason: { code: 'HOLD_CONFLICT' } });
  });
  it('idempotent double-click does not resend or create duplicates', async () => {
    const { service, messages, repo } = setup(), send = vi.spyOn(messages, 'send'), request = op();
    const [a, b] = await Promise.all([commit(service, guardian, request), commit(service, guardian, request)]);
    expect(a.id).toBe(b.id); expect(send).toHaveBeenCalledTimes(4); expect((await repo.snapshot()).meetings).toHaveLength(4);
    await expect(commit(service, guardian, { ...request, format: 'in_person' })).rejects.toMatchObject({ code: 'IDEMPOTENCY_CONFLICT' });
  });
  it('rescheduling frees previous slot and cancellation keeps reason and audit', async () => {
    const { service, repo } = setup(); const a = await commit(service, guardian, op());
    const b = await commit(service, guardian, op({ action: 'reschedule', meetingId: a.id, expectedRevision: a.revision, slotId: 'demo-slot-1-2-7' }));
    const available = await service.availability(guardian, 'demo-s2', 'online'); expect(available.find(s => s.id === a.slotId)?.available).toBe(true); expect(available.find(s => s.id === b.slotId)?.available).toBe(false);
    const c = await commit(service, guardian, op({ action: 'cancel', meetingId: a.id, expectedRevision: b.revision, reason: 'Viagem' }));
    expect(c.status).toBe('cancelled'); expect(c.reason).toBe('Viagem'); expect(c.history).toHaveLength(3); expect(c.deliveries.some(d => d.recipient === 'admin')).toBe(true); expect((await repo.snapshot()).meetings.find(m => m.id === c.id)?.status).toBe('cancelled');
  });
  it('format change keeps interval and rejects incompatible format', async () => {
    const { service } = setup(); const a = await commit(service, guardian, op());
    const b = await commit(service, guardian, op({ action: 'format', meetingId: a.id, expectedRevision: a.revision, format: 'in_person' })); expect(b.start).toBe(a.start); expect(b.end).toBe(a.end);
    const c = await commit(service, guardian, op({ action: 'reschedule', meetingId: a.id, expectedRevision: b.revision, slotId: 'demo-slot-1-2-1' }));
    await expect(commit(service, guardian, op({ action: 'format', meetingId: c.id, expectedRevision: c.revision, format: 'in_person' }))).rejects.toMatchObject({ code: 'FORMAT_UNAVAILABLE' });
  });
  it('teacher is read-only with no nested contact leaks; guardian IDOR is rejected', async () => {
    const { service, repo } = setup();
    const v = visibleSnapshot(teacher, await repo.snapshot()); expect(v.meetings.every(m => m.teacherId === teacher.teacherId)).toBe(true); expect(v.slots.every(s => s.teacherId === teacher.teacherId)).toBe(true);
    const serialized = JSON.stringify(v); expect(serialized).not.toContain('familia@example.test'); expect(serialized).not.toContain('+5561991234567'); expect(serialized).not.toContain('ownerEmail');
    await expect(commit(service, teacher, op())).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(commit(service, guardian, op({ action: 'cancel', studentId: 'demo-s3', meetingId: 'demo-m2', expectedRevision: 1 }))).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(service.availability(guardian, 'demo-s3', 'online')).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });
  it('guardian two-hour deadline is enforced server-side; admin retains operational access', async () => {
    const { repo } = setup(); const m = (await repo.snapshot()).meetings[0];
    await repo.save({ ...m, start: '2026-11-13T14:00:00-03:00', end: '2026-11-13T14:30:00-03:00', slotId: 'demo-slot-0-0-6' }, false);
    const late = new SchedulingService(repo, new MemoryLockProvider(), new DemoCalendar(), new DemoMessages(), new DemoMessages(), [], new SlotHolds(new MemoryStore(), 'late-test-secret', clock), { now: () => new Date('2026-11-13T15:00:00.001Z') });
    const request = op({ action: 'cancel', studentId: m.studentId, meetingId: m.id, expectedRevision: 1 });
    await expect(late.execute(guardian, request)).rejects.toMatchObject({ code: 'CUTOFF' });
    expect((await late.execute(admin, request)).status).toBe('cancelled');
  });
  it('Monday write failure preserves original reservation', async () => {
    const { service, repo } = setup(); const a = await commit(service, guardian, op());
    vi.spyOn(repo, 'save').mockRejectedValueOnce(new DomainError('MONDAY_UNAVAILABLE', 503));
    await expect(commit(service, guardian, op({ action: 'reschedule', meetingId: a.id, expectedRevision: a.revision, slotId: 'demo-slot-1-2-7' }))).rejects.toMatchObject({ code: 'MONDAY_UNAVAILABLE' });
    expect((await repo.snapshot()).meetings.find(m => m.id === a.id)?.slotId).toBe(a.slotId);
  });
  it('Calendar failure preserves official booking and leaves notifications pending, reconciliation is safe', async () => {
    const sync = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ state: 'sent', eventId: 'real-provider-event', meetUrl: 'https://meet.google.com/abc-defg-hij' });
    const { service, messages } = setup({ sync }), send = vi.spyOn(messages, 'send');
    const a = await commit(service, guardian, op()); expect(a.calendarState).toBe('failed'); expect(a.status).toBe('active'); expect(send).not.toHaveBeenCalled();
    const b = await service.reconcile(admin, a.id); expect(b.calendarState).toBe('sent'); expect(send).toHaveBeenCalledTimes(4); expect(b.deliveries[0].text).toContain('https://meet.google.com/abc-defg-hij');
  });
  it('ambiguous notification failures are recorded and never blindly retried', async () => {
    const { service, messages } = setup(); const send = vi.spyOn(messages, 'send').mockRejectedValue(new Error('timeout'));
    const a = await commit(service, guardian, op({ format: 'in_person' })); expect(a.deliveries.every(d => d.state === 'uncertain')).toBe(true);
    await service.reconcile(admin, a.id); expect(send).toHaveBeenCalledTimes(4);
  });
  it('contact changes require new verification and malformed payloads never commit', async () => {
    const { service } = setup(); await expect(commit(service, guardian, op({ contact: { ...contact, email: 'stolen@example.test' } }))).rejects.toMatchObject({ code: 'VERIFY_EMAIL' });
    await expect(commit(service, guardian, op({ contact: { ...contact, phone: '(00) 99999-9999' } }))).rejects.toMatchObject({ code: 'VALIDATION' });
    expect(normalizeName('MARIA DA SILVA E SOUZA')).toBe('Maria da Silva e Souza'); expect(phoneSchema.safeParse('61991234567').success).toBe(true); expect(contactSchema.safeParse({ ...contact, name: 'Ana' }).success).toBe(false);
  });
  it('stale revisions fail before changing a record', async () => {
    const { service } = setup(); const a: Meeting = await commit(service, guardian, op());
    await expect(commit(service, guardian, op({ action: 'cancel', meetingId: a.id, expectedRevision: 0 }))).rejects.toMatchObject({ code: 'STALE' });
  });
});
