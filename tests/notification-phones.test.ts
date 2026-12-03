import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { decodeRecord, encodeRecord } from '@/lib/integrations/monday-record';
import { demoFixture, DemoRepository } from '@/lib/demo/repository';
import { buildDeliveries } from '@/lib/domain/notifications';
import { contactSchema } from '@/lib/domain/validation';
import { SchedulingService } from '@/lib/domain/scheduling';
import { MemoryStore } from '@/lib/auth/store';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { SlotHolds } from '@/lib/integrations/slot-holds';
import type { Actor, Delivery, MessageService } from '@/lib/domain/model';
import example from '../docs/monday-schema.example.json';

type Item = Awaited<ReturnType<MondayClient['items']>>[number];
const guardianPhone = '+5561987654321', teacherPhone = '+5561998765432';
function setup() {
  const config = mondayConfigSchema.parse(example), fixture = demoFixture(), original = fixture.meetings[0];
  config.studentBoards = [config.studentBoards[0]];
  const values = (data: Record<string, string>): Item['column_values'] => Object.entries(data).map(([id, text]) => ({ id, text, value: null }));
  const directory: Item = { id: 'demo-t1', name: 'Canonical Teacher', column_values: values({ [config.teacher.email]: 'teacher.clara@example.test', [config.teacher.phone]: '+5561995432187', [config.teacher.whatsappConsent]: 'true' }) };
  const form: Item = { id: 'availability-answer', name: 'Display name is not identity', column_values: values({ [config.availability.email]: 'teacher.clara@example.test', [config.availability.phone]: teacherPhone, [config.availability.inPersonAvailability]: 'MWM', [config.availability.inPersonObservations]: '', [config.availability.onlineAvailability]: 'MWM', [config.availability.onlineObservations]: '' }) };
  const answerRows = [form], chunks = encodeRecord(original, config.recordColumns);
  const meeting: Item = { id: original.id, name: 'Student', column_values: [...values(Object.fromEntries(config.recordColumns.map(id => [id, chunks[id].text]))), ...values({ [config.meeting.phone]: guardianPhone })] };
  const client = new MondayClient('test-token', 'TEST_VERSION');
  const items = vi.spyOn(client, 'items').mockImplementation(async board => board === config.teachersBoard ? [directory] : board === config.availabilityBoard ? answerRows : board === config.ptscsBoard ? [meeting] : [{ id: original.studentId, name: 'Official Student', column_values: values({ [config.student.teacherId]: directory.id, [config.student.guardianEmails]: original.ownerEmail }) }]);
  const query = vi.spyOn(client, 'query').mockResolvedValue({ change_multiple_column_values: { id: original.id } });
  const repo = new MondayApiRepository(client, config);
  const phone = (item: Item, id: string, value: string) => { const c = item.column_values.find(c => c.id === id)!; c.text = value; c.value = null; };
  return { config, repo, form, meeting, answerRows, items, query, phone, original };
}

describe('Notification numbers are sourced from their own boards', () => {
  it('uses the PTSC guardian phone and Availability teacher phone with separate recipients and languages', async () => {
    const { repo, config, items, original } = setup(), s = await repo.snapshot(), m = s.meetings[0], t = s.teachers[0];
    expect(m.contact.phone).toBe(guardianPhone); expect(t.phone).toBe(teacherPhone);
    expect(m.ownerEmail).toBe(original.ownerEmail); expect(t.email).toBe('teacher.clara@example.test');
    const deliveries = buildDeliveries('book', 'operation', m, s.students[0], t, []).filter(d => d.channel === 'whatsapp');
    expect(deliveries.map(d => [d.recipient, d.language, d.to])).toEqual([['guardian', 'pt', guardianPhone], ['teacher', 'en', teacherPhone]]);
    expect(items.mock.calls.find(([board]) => board === config.teachersBoard)?.[1]).not.toContain(config.teacher.phone);
    expect(items).toHaveBeenCalledWith(config.ptscsBoard, [...config.recordColumns, config.meeting.phone]);
  });
  it('accepts missing numbers, then sees filled, changed and removed teacher phones on subsequent reads', async () => {
    const { repo, config, form, meeting, answerRows, phone } = setup();
    phone(form, config.availability.phone, ''); phone(meeting, config.meeting.phone, '');
    let s = await repo.snapshot();
    expect(s.teachers[0].phone).toBe(''); expect(s.meetings[0].contact.phone).toBe(''); expect(s.slots.length).toBeGreaterThan(0);
    expect(buildDeliveries('book', 'op', s.meetings[0], s.students[0], s.teachers[0], []).filter(d => d.channel === 'whatsapp')).toEqual([]);
    phone(form, config.availability.phone, '(61) 99876-5432'); phone(meeting, config.meeting.phone, guardianPhone);
    s = await repo.snapshot(); expect(s.teachers[0].phone).toBe(teacherPhone); expect(s.meetings[0].contact.phone).toBe(guardianPhone);
    phone(form, config.availability.phone, '+55 61 99543-2187'); expect((await repo.snapshot()).teachers[0].phone).toBe('+5561995432187');
    answerRows.length = 0;
    s = await repo.snapshot(); expect(s.teachers[0].phone).toBe(''); expect(s.slots).toEqual([]);
  });
  it('persists an explicitly empty board phone without relaxing the contact form validation', async () => {
    const { repo, config, meeting, phone, query } = setup(); phone(meeting, config.meeting.phone, '');
    const m = (await repo.snapshot()).meetings[0]; await repo.save(m, false);
    const payload = JSON.parse(query.mock.calls[0][1].values as string);
    expect(payload[config.meeting.phone]).toBeNull();
    expect(decodeRecord(config.recordColumns.map(id => payload[id].text)).contact.phone).toBe('');
    expect(contactSchema.safeParse(m.contact).success).toBe(false);
  });
  it.each(['guardian', 'teacher'] as const)('rejects a malformed %s number instead of falling back to another source', async role => {
    const { repo, config, form, meeting, phone, query } = setup();
    phone(role === 'teacher' ? form : meeting, role === 'teacher' ? config.availability.phone : config.meeting.phone, 'invalid phone');
    await expect(repo.snapshot()).rejects.toMatchObject({ code: 'MONDAY_SCHEMA' }); expect(query).not.toHaveBeenCalled();
  });
  it('does not infer teacher consent from submitting a phone number', async () => {
    const { repo, config } = setup(); delete config.teacher.whatsappConsent;
    const s = await repo.snapshot(), deliveries = buildDeliveries('book', 'op', s.meetings[0], s.students[0], s.teachers[0], []);
    expect(s.teachers[0].phone).toBe(teacherPhone); expect(s.teachers[0].whatsappConsent).toBe(false);
    expect(deliveries.some(d => d.channel === 'whatsapp' && d.recipient === 'teacher')).toBe(false);
  });
  it('rejects duplicate form answers rather than selecting an arbitrary notification phone', async () => {
    const { repo, answerRows, form } = setup(); answerRows.push({ ...form, id: 'other-answer' });
    await expect(repo.snapshot()).rejects.toMatchObject({ code: 'MONDAY_AVAILABILITY' });
  });
});

describe('Reconciliation never silently changes queued recipients', () => {
  it.each(['', '+5561995432187'])('blocks a teacher delivery if the current source phone is %s', async currentPhone => {
    const repo = new DemoRepository(), original = repo.snapshot.bind(repo), clock = { now: () => new Date('2026-11-19T12:00:00-03:00') };
    let removed = false;
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => { const s = await original(); if (removed) s.teachers.find(t => t.id === 'demo-t2')!.phone = currentPhone; return s; });
    const send = vi.fn<(delivery: Delivery) => ReturnType<MessageService['send']>>().mockResolvedValue('failed');
    const whatsapp: MessageService = { send, otp: async () => {} }, emails = new DemoMessages();
    const service = new SchedulingService(repo, new MemoryLockProvider(), new DemoCalendar(), emails, whatsapp, [], new SlotHolds(new MemoryStore(), 'test-secret', clock), clock);
    const actor: Actor = { email: 'familia@example.test', role: 'guardian', sessionId: 'family' };
    const hold = await service.reserve(actor, { studentId: 'demo-s2', slotId: 'demo-slot-1-0-6', format: 'in_person' });
    const m = await service.execute(actor, { operationId: randomUUID(), action: 'book', studentId: 'demo-s2', slotId: 'demo-slot-1-0-6', holdToken: hold.token, format: 'in_person', contact: { name: 'Marina de Exemplo', email: actor.email, phone: guardianPhone, whatsappConsent: false } });
    expect(send).toHaveBeenCalledTimes(1); const recipient = m.deliveries.find(d => d.channel === 'whatsapp')!.to;
    removed = true;
    const result = await service.reconcile({ email: 'admin@example.test', role: 'admin', sessionId: 'admin' }, m.id);
    expect(send).toHaveBeenCalledTimes(1);
    expect(result.deliveries.find(d => d.channel === 'whatsapp')).toMatchObject({ to: recipient, state: 'failed' });
  });
});
