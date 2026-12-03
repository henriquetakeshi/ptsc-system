import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { DemoRepository } from '@/lib/demo/repository';
import { SchedulingService } from '@/lib/domain/scheduling';
import { MemoryStore } from '@/lib/auth/store';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { SlotHolds } from '@/lib/integrations/slot-holds';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import { buildDeliveries, deliveryContent } from '@/lib/domain/notifications';
import { renderTemplate } from '@/lib/domain/message-catalog';

describe('School message templates and confirmation boundary', () => {
  it('keeps the parent in Portuguese and the teacher in English with subjects and a two-hour notice', async () => {
    const s = await new DemoRepository().snapshot(), m = s.meetings[0], student = s.students.find(st => st.id === m.studentId)!, teacher = s.teachers.find(t => t.id === m.teacherId)!;
    const messages = buildDeliveries('book', 'operation', m, student, teacher, []);
    expect(messages.filter(d => d.recipient === 'guardian').every(d => d.templateId === 'T02' && d.text.includes('duas horas antes') && d.subject?.includes('agendada'))).toBe(true);
    expect(messages.filter(d => d.recipient === 'teacher').every(d => d.templateId === 'T03' && d.language === 'en' && d.text.includes('Hi, Clara!'))).toBe(true);
    expect(messages.every(d => !/\{\{|09h00|09:01/.test(d.text))).toBe(true);
  });
  it('renders the prior interval from audit and uses only the current confirmed link after rescheduling', async () => {
    const s = await new DemoRepository().snapshot(), m = s.meetings[0];
    const current = { ...m, format: 'online' as const, meetUrl: 'https://meet.google.com/abc-defg-hij', history: [{ operationId: randomUUID(), fingerprint: 'test', action: 'reschedule' as const, actor: m.ownerEmail, at: '2026-11-24T12:00:00Z', previous: { slotId: m.slotId, format: m.format, status: m.status, start: '2026-12-01T15:30:00-03:00', end: '2026-12-01T15:45:00-03:00' } }] };
    const message = deliveryContent('reschedule', 'guardian', current, s.students[0], s.teachers[0]);
    expect(message.templateId).toBe('T04'); expect(message.text).toContain('Horário anterior: 15:30 – 15:45'); expect(message.text).toContain(current.meetUrl);
  });
  it('refuses missing variables and removes line breaks from email subjects', () => {
    expect(() => renderTemplate('T01', {})).toThrow('MESSAGE_TEMPLATE');
    const m = renderTemplate('T12', { student_name: 'Nome\r\nBcc: outro@example.test', parent_full_name: 'Responsável', teacher_name: 'Teacher', session: 'MWA', date: '1 dezembro', time: '15:30', format_pt: 'Online', cancellation_reason_or_not_provided: 'Não informado', canceled_by_role: 'Responsável' });
    expect(m.subject).not.toMatch(/[\r\n]/);
  });
  it('revalidates notice at commit even while the five-minute hold is still valid', async () => {
    const repo = new DemoRepository(), messages = new DemoMessages(); let now = new Date('2026-12-01T07:29:59-03:00');
    const clock = { now: () => now }, holds = new SlotHolds(new MemoryStore(), 'notice-at-commit', clock);
    const service = new SchedulingService(repo, new MemoryLockProvider(), new DemoCalendar(), messages, messages, [], holds, clock);
    const actor = { role: 'guardian' as const, email: 'familia@example.test', sessionId: 'family' };
    const h = await service.reserve(actor, { studentId: 'demo-s2', slotId: 'demo-slot-1-0-0', format: 'online' });
    now = new Date('2026-12-01T07:30:00.001-03:00');
    await expect(service.execute(actor, { operationId: randomUUID(), studentId: 'demo-s2', slotId: 'demo-slot-1-0-0', action: 'book', format: 'online', holdToken: h.token, contact: { name: 'Responsável Exemplo', email: actor.email, phone: '+5561991234567', whatsappConsent: false } })).rejects.toMatchObject({ code: 'PAST_OR_SAME_DAY' });
    expect((await repo.snapshot()).meetings.some(m => m.studentId === 'demo-s2' && m.status === 'active')).toBe(false);
  });
});
