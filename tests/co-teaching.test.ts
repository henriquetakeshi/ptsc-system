import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type { Actor, CalendarService, Meeting, Repository, Snapshot, Slot, MessageService, Delivery, Format } from '@/lib/domain/model';
import { allocation, teachingSnapshot } from '@/lib/domain/co-teaching';
import { SchedulingService } from '@/lib/domain/scheduling';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { MemoryStore } from '@/lib/auth/store';
import { SlotHolds } from '@/lib/integrations/slot-holds';
import { DemoMessages } from '@/lib/integrations/demo';
import { visibleSnapshot } from '@/lib/domain/access';
import { decodeRecord, encodeRecord } from '@/lib/integrations/monday-record';

const clock = { now: () => new Date('2026-11-24T12:00:00Z') };
const actor = (n: number): Actor => ({ role: 'guardian', email: `family${n}@example.test`, sessionId: `session${n}` });
const rule = { key: 'test-wc-cathy', date: '2026-12-04', primaryTeacherId: 'primary', secondaryTeacherId: 'secondary' };
const contact = (n: number) => ({ name: 'Responsável Exemplo', email: actor(n).email, phone: '+5561991234567', whatsappConsent: true });
function setup(whatsapp?: MessageService, jointOnly = false) {
  const slots: Slot[] = ['2026-12-01', '2026-12-04'].flatMap(day => ['primary', 'secondary'].flatMap(teacherId => [0, 1, 2].map(i => ({ id: `${day}:${teacherId}:${i}`, teacherId, start: `${day}T15:${30 + i * 20 < 60 ? 30 + i * 20 : 10}:00-03:00`, end: `${day}T15:45:00-03:00`, formats: ['online', 'in_person'] as Slot['formats'], enabled: true })).map((s, i) => ({ ...s, start: new Date(+new Date(`${day}T15:30:00-03:00`) + i * 20 * 60000).toISOString(), end: new Date(+new Date(`${day}T15:45:00-03:00`) + i * 20 * 60000).toISOString() }))));
  const data: Snapshot = {
    teachers: ['primary', 'secondary'].map(id => ({ id, name: `${id} Teacher`, email: `${id}@example.test`, phone: id === 'primary' ? '+5561998765432' : '+5561997654321', whatsappConsent: true })),
    students: [1, 2, 3].map(n => ({ id: `s${n}`, name: `Aluno Exemplo ${n}`, campus: 'Park Way', session: 'MWA', teacherId: 'primary', guardianEmails: [], teachingRule: { ...rule, ...(jointOnly ? { jointOnly: true } : {}) } })), slots, meetings: []
  };
  data.students.push({ id: 'other', name: 'Outra Turma', campus: 'Park Way', session: 'MWA', teacherId: 'secondary', guardianEmails: [] });
  if (jointOnly) { data.teachers[0].name = 'Júlia Rachid de Souza Sampaio'; data.teachers[1].name = 'Clara Ribeiro Oliveira'; }
  const repo: Repository = {
    snapshot: async () => teachingSnapshot(structuredClone(data)), slots: async () => structuredClone(data.slots),
    save: async (m, isNew) => { const row = structuredClone(m); if (isNew) data.meetings.push(row); else data.meetings[data.meetings.findIndex(old => old.id === m.id)] = row; return structuredClone(row); }
  };
  const sync = vi.fn<CalendarService['sync']>(async m => ({ eventId: `event-${m.id}`, meetUrl: m.status === 'active' && m.format === 'online' ? 'https://meet.google.com/abc-defg-hij' : undefined, state: 'sent' }));
  const messages = new DemoMessages(), send = vi.spyOn(messages, 'send');
  const holds = new SlotHolds(new MemoryStore(), 'test-co-teaching', clock);
  const service = new SchedulingService(repo, new MemoryLockProvider(), { sync }, messages, whatsapp ?? messages, [], holds, clock);
  const select = (n: number, day = '2026-12-04', i = 0, meetingId?: string, format: Format = 'online') => service.reserve(actor(n), { studentId: `s${n}`, slotId: `${day}:primary:${i}`, format, ...(meetingId ? { meetingId } : {}) });
  const book = async (n: number, day = '2026-12-04', i = 0, format: Format = 'online') => { const h = await select(n, day, i, undefined, format); return service.execute(actor(n), { operationId: randomUUID(), action: 'book', studentId: `s${n}`, slotId: `${day}:primary:${i}`, format, contact: contact(n), holdToken: h.token }); };
  const cancel = async (n: number, m: Meeting) => service.execute(actor(n), { operationId: randomUUID(), action: 'cancel', studentId: `s${n}`, meetingId: m.id, expectedRevision: (await repo.snapshot()).meetings.find(row => row.id === m.id)!.revision, format: 'online', contact: contact(n) });
  return { data, repo, service, sync, send, select, book, cancel };
}

describe('legacy joint Friday attendance and split records', () => {
  it('withdraws obsolete queued drafts after a split and keeps their original text immutable', async () => {
    const staged = new Map<string, string>();
    const send = vi.fn(async (d: Delivery) => { if (staged.has(d.id) && staged.get(d.id) !== d.text) throw Error('MUTATED_DRAFT'); staged.set(d.id, d.text); return { state: 'pending' as const, queueItemId: `queued-${d.id}` }; });
    const supersede = vi.fn(async () => true);
    const { book, repo, cancel } = setup({ send, supersede, otp: async () => {} });
    const first = await book(1); const original = first.deliveries.find(d => d.channel === 'whatsapp')!;
    const before = original.text; await book(2);
    const split = (await repo.snapshot()).meetings.find(m => m.id === first.id)!;
    const withdrawn = split.deliveries.find(d => d.id === original.id)!;
    expect(withdrawn.state).toBe('superseded'); expect(withdrawn.text).toBe(before); expect(supersede).toHaveBeenCalled();
    expect(send.mock.calls.filter(([d]) => d.id === original.id)).toHaveLength(1);
    await cancel(1, split);
    expect((await repo.snapshot()).meetings.flatMap(m => m.deliveries).some(d => d.state === 'uncertain')).toBe(false);
  });
  it('reserves both teachers for the first family and exposes only permitted teacher details', async () => {
    const { book, sync, repo, send } = setup(); const m = await book(1);
    expect(m.participantTeacherIds).toEqual(['primary', 'secondary']);
    expect(sync.mock.calls[0][3]?.map(t => t.id)).toEqual(['secondary']);
    expect(send).toHaveBeenCalledTimes(6);
    const snapshot = await repo.snapshot();
    for (const id of ['primary', 'secondary']) {
      const view = visibleSnapshot({ role: 'teacher', teacherId: id, email: `${id}@example.test`, sessionId: id }, snapshot);
      expect(view.meetings).toHaveLength(1);
      expect(view.meetings[0]).not.toHaveProperty('contact'); expect(view.meetings[0]).not.toHaveProperty('deliveries');
    }
    const columns = Array.from({ length: 16 }, (_, n) => `record${n}`), record = encodeRecord(m, columns);
    expect(decodeRecord(columns.map(id => record[id].text)).teachingRule).toEqual(rule);
  });
  it('keeps Tuesday attendance exclusively with the primary teacher', async () => {
    const { book, sync } = setup(); const m = await book(1, '2026-12-01');
    expect(m.participantTeacherIds).toEqual(['primary']); expect(m.teachingRule).toBeUndefined(); expect(sync.mock.calls[0][3]).toEqual([]);
  });
  it('splits a second reservation, updates the first invitation, and rejects a third family', async () => {
    const { book, select, repo, sync } = setup(); const first = await book(1), second = await book(2);
    const rows = (await repo.snapshot()).meetings;
    expect(rows.find(m => m.id === first.id)?.participantTeacherIds).toEqual(['primary']);
    expect(second.teacherId).toBe('secondary'); expect(second.participantTeacherIds).toEqual(['secondary']);
    expect(sync.mock.calls.filter(([m]) => m.id === first.id).map(([, , , additional]) => additional?.length)).toEqual([1, 0]);
    await expect(select(3)).rejects.toMatchObject({ code: 'CONFLICT' });
  });
  it('rejoins the surviving reservation after either family cancels, without creating another event', async () => {
    const { book, cancel, repo, sync } = setup(); const first = await book(1), second = await book(2);
    await cancel(1, first);
    const surviving = (await repo.snapshot()).meetings.find(m => m.id === second.id)!;
    expect(surviving.participantTeacherIds).toEqual(['primary', 'secondary']);
    expect(sync.mock.calls.filter(([m]) => m.id === second.id).at(-1)?.[3]?.map(t => t.id)).toEqual(['primary']);
    expect(surviving.eventId).toBe(second.eventId);
  });
  it('holds both resources and does not offer the secondary teacher to an unrelated class', async () => {
    const { select, service, book } = setup(); const h = await select(1), repeated = await select(1);
    expect(repeated.expiresAt).toBe(h.expiresAt); expect(repeated.token).toBe(h.token);
    await expect(service.reserve(actor(2), { studentId: 'other', slotId: '2026-12-04:secondary:0', format: 'online' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    await book(1);
    await expect(service.reserve(actor(2), { studentId: 'other', slotId: '2026-12-04:secondary:0', format: 'online' })).rejects.toMatchObject({ code: 'CONFLICT' });
  });
  it('does not renew priority and requires a fresh selection if the other reservation disappears', async () => {
    const { book, select, cancel, service } = setup(); const first = await book(1), h = await select(2);
    await cancel(1, first);
    await expect(service.execute(actor(2), { operationId: randomUUID(), action: 'book', studentId: 's2', slotId: '2026-12-04:primary:0', format: 'online', contact: contact(2), holdToken: h.token })).rejects.toMatchObject({ code: 'HOLD_EXPIRED' });
  });
  it('requires both normal journeys and respects conflicts with the secondary teacher', async () => {
    const { data, select, service } = setup(); data.slots.find(s => s.id === '2026-12-04:secondary:0')!.enabled = false;
    await expect(select(1)).rejects.toMatchObject({ code: 'UNAVAILABLE' });
    data.slots.find(s => s.id === '2026-12-04:secondary:0')!.enabled = true;
    const h = await service.reserve(actor(3), { studentId: 'other', slotId: '2026-12-04:secondary:0', format: 'online' });
    await service.execute(actor(3), { operationId: randomUUID(), action: 'book', studentId: 'other', slotId: '2026-12-04:secondary:0', format: 'online', contact: contact(3), holdToken: h.token });
    await expect(select(1)).rejects.toMatchObject({ code: 'CONFLICT' });
  });
  it('moves one family and rejoins both remaining appointments at separate, buffered times', async () => {
    const { book, select, service, repo } = setup(); const first = await book(1); await book(2);
    const current = (await repo.snapshot()).meetings.find(m => m.id === first.id)!;
    const h = await select(1, '2026-12-04', 1, first.id);
    await service.execute(actor(1), { operationId: randomUUID(), action: 'reschedule', studentId: 's1', meetingId: first.id, expectedRevision: current.revision, slotId: '2026-12-04:primary:1', format: 'online', contact: contact(1), holdToken: h.token });
    const rows = (await repo.snapshot()).meetings;
    expect(rows.every(m => m.participantTeacherIds?.length === 2)).toBe(true);
    expect(rows[0].start).not.toBe(rows[1].start);
  });
  it('keeps the second confirmation pending if the first Google invitation cannot be split', async () => {
    const { book, service, sync, repo } = setup(); await book(1); sync.mockRejectedValueOnce(new Error('simulated Google interruption'));
    const second = await book(2);
    expect(second.calendarState).toBe('pending'); expect(second.deliveries.every(d => d.state === 'pending')).toBe(true);
    expect((await repo.snapshot()).meetings[0].calendarState).toBe('failed');
    const reconciled = await service.reconcile({ role: 'admin', email: 'admin@example.test', sessionId: 'admin' }, second.id);
    expect(reconciled.calendarState).toBe('sent'); expect(reconciled.deliveries.every(d => d.state === 'demo')).toBe(true);
  });
  it('removes the first meeting from the secondary dashboard after the split and announces assignment changes once', async () => {
    const { book, repo, service, send } = setup(); const first = await book(1), second = await book(2);
    const snapshot = await repo.snapshot();
    const view = visibleSnapshot({ role: 'teacher', teacherId: 'secondary', email: 'secondary@example.test', sessionId: 'secondary' }, snapshot);
    expect(view.meetings.map(m => m.id)).toEqual([second.id]);
    const removed = snapshot.meetings.find(m => m.id === first.id)!.deliveries.find(d => d.templateId === 'T19' && d.teacherId === 'secondary')!;
    expect(removed.text).toContain('no longer assigned'); expect(removed.text).not.toContain('https://meet.google.com/');
    const count = send.mock.calls.length;
    await service.reconcile({ role: 'admin', email: 'admin@example.test', sessionId: 'admin' }, second.id);
    expect(send).toHaveBeenCalledTimes(count);
  });
  it('deletes the canceled invitation before inviting both teachers to the surviving meeting', async () => {
    const { book, cancel, sync } = setup(); const first = await book(1), second = await book(2); sync.mockClear();
    await cancel(1, first);
    expect(sync.mock.calls.map(([m]) => [m.id, m.status])).toEqual([[first.id, 'cancelled'], [second.id, 'active']]);
  });
  it('defers the rejoin after a failed cancellation and reconciles safely from the surviving meeting', async () => {
    const { book, cancel, sync, service, repo } = setup(); const first = await book(1), second = await book(2); sync.mockClear();
    sync.mockRejectedValueOnce(new Error('simulated delete interruption'));
    const failed = await cancel(1, first);
    expect(failed.calendarState).toBe('failed'); expect(sync).toHaveBeenCalledTimes(1);
    expect((await repo.snapshot()).meetings.find(m => m.id === second.id)?.participationKey).toBe('secondary');
    const recovered = await service.reconcile({ role: 'admin', email: 'admin@example.test', sessionId: 'admin' }, second.id);
    expect(recovered.calendarState).toBe('sent'); expect(recovered.participationKey).toBe('primary|secondary');
    expect(sync.mock.calls.slice(1).map(([m]) => m.id)).toEqual([first.id, second.id]);
  });
});

describe('WC Cathy Friday appointments always include both teachers', () => {
  it.each(['in_person', 'online'] as const)('notifies both teachers and shows both dashboards and guardian names for %s', async format => {
    const { book, repo, sync, send, service } = setup(undefined, true);
    const m = await book(1, '2026-12-04', 0, format);
    expect(m.participantTeacherIds).toEqual(['primary', 'secondary']);
    expect(m.teachingRule?.jointOnly).toBe(true);
    const emails = send.mock.calls.map(([d]) => d).filter(d => d.channel === 'email');
    expect(emails.map(d => d.to).sort()).toEqual(['family1@example.test', 'primary@example.test', 'secondary@example.test']);
    expect(emails.find(d => d.recipient === 'guardian')?.text).toContain('Júlia Rachid e Clara Ribeiro');
    expect(emails.filter(d => d.recipient === 'teacher').map(d => d.teacherId)).toEqual(['primary', 'secondary']);
    if (format === 'online') expect(sync.mock.calls[0][3]?.map(t => t.id)).toEqual(['secondary']);
    const snapshot = await repo.snapshot();
    for (const id of ['primary', 'secondary']) {
      const view = visibleSnapshot({ role: 'teacher', teacherId: id, email: `${id}@example.test`, sessionId: id }, snapshot);
      expect(view.meetings).toHaveLength(1);
      expect(view.meetings[0]).toMatchObject({ participantTeacherNames: ['Júlia Rachid', 'Clara Ribeiro'] });
      expect(view.meetings[0]).not.toHaveProperty('contact');
    }
    expect(visibleSnapshot(actor(1), snapshot).meetings[0]).toMatchObject({ participantTeacherNames: ['Júlia Rachid', 'Clara Ribeiro'] });
    const count = send.mock.calls.length;
    await service.reconcile({ role: 'admin', email: 'admin@example.test', sessionId: 'admin' }, m.id);
    expect(send).toHaveBeenCalledTimes(count);
  });

  it('rejects a second family, including approved exceptions, and preserves both invitations', async () => {
    const { book, select, repo, service, sync } = setup(undefined, true);
    const first = await book(1);
    await expect(select(2)).rejects.toMatchObject({ code: 'CONFLICT' });
    const view = await service.availability(actor(2), 's2', 'online');
    expect(view.find(s => s.id === '2026-12-04:primary:0')?.available).toBe(false);
    const snapshot = await repo.snapshot();
    expect(() => allocation(snapshot.students[1], snapshot.slots.find(s => s.id === '2026-12-04:primary:0')!, 'online', snapshot, undefined, true)).toThrow();
    expect(snapshot.meetings).toHaveLength(1);
    expect(snapshot.meetings[0].participantTeacherIds).toEqual(['primary', 'secondary']);
    expect(sync.mock.calls.filter(([m]) => m.id === first.id)).toHaveLength(1);
  });

  it('serializes simultaneous selections and holds both teachers', async () => {
    const { select, service } = setup(undefined, true);
    const attempts = await Promise.allSettled([select(1), select(2)]);
    expect(attempts.filter(a => a.status === 'fulfilled')).toHaveLength(1);
    expect(attempts.find(a => a.status === 'rejected')).toMatchObject({ reason: { code: 'HOLD_CONFLICT' } });
    await expect(service.reserve(actor(3), { studentId: 'other', slotId: '2026-12-04:secondary:0', format: 'online' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
  });

  it('releases both teachers on cancellation and books both for the next family', async () => {
    const { book, cancel, repo } = setup(undefined, true);
    const first = await book(1); await cancel(1, first);
    const next = await book(2);
    expect(next.participantTeacherIds).toEqual(['primary', 'secondary']);
    expect((await repo.snapshot()).meetings.filter(m => m.status === 'active')).toHaveLength(1);
  });

  it('keeps non-Friday meetings and other classes assigned to their main teacher only', async () => {
    const { book, service, data } = setup(undefined, true);
    const tuesday = await book(1, '2026-12-01');
    expect(tuesday.participantTeacherIds).toEqual(['primary']); expect(tuesday.teachingRule).toBeUndefined();
    expect((await service.availability(actor(2), 's2', 'online')).find(s => s.id === '2026-12-04:primary:0')).toMatchObject({ participantTeacherNames: ['Júlia Rachid', 'Clara Ribeiro'] });
    const other = await service.reserve(actor(3), { studentId: 'other', slotId: '2026-12-04:secondary:0', format: 'online' });
    expect(other).toBeDefined();
    data.slots.find(s => s.id === '2026-12-04:secondary:1')!.enabled = false;
    await expect(service.reserve(actor(2), { studentId: 's2', slotId: '2026-12-04:primary:1', format: 'online' })).rejects.toMatchObject({ code: 'UNAVAILABLE' });
  });

  it('round-trips joint-only attendance in the official record and its previous audit entry', async () => {
    const { book } = setup(undefined, true); const m = await book(1);
    m.history.push({ ...m.history[0], previous: { slotId: m.slotId, format: m.format, status: m.status, teachingRule: m.teachingRule } });
    const columns = Array.from({ length: 16 }, (_, n) => `record${n}`), encoded = encodeRecord(m, columns);
    const decoded = decodeRecord(columns.map(id => encoded[id].text));
    expect(decoded.teachingRule?.jointOnly).toBe(true);
    expect(decoded.history.at(-1)?.previous?.teachingRule?.jointOnly).toBe(true);
  });
});
