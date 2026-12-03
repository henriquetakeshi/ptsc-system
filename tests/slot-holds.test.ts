import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { DemoRepository } from '@/lib/demo/repository';
import { MemoryStore } from '@/lib/auth/store';
import { SchedulingService } from '@/lib/domain/scheduling';
import { DomainError, type Actor } from '@/lib/domain/model';
import { DemoCalendar, DemoMessages } from '@/lib/integrations/demo';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { SlotHolds } from '@/lib/integrations/slot-holds';

const first: Actor = { email: 'familia@example.test', role: 'guardian', sessionId: 'first-session' };
const second: Actor = { email: 'semreuniao@example.test', role: 'guardian', sessionId: 'second-session' };
const request = { studentId: 'demo-s2', slotId: 'demo-slot-1-1-6', format: 'in_person' as const };
function setup() {
  let now = +new Date('2026-11-16T14:50:05-03:00');
  const clock = { now: () => new Date(now) }, repo = new DemoRepository(), messages = new DemoMessages();
  const service = new SchedulingService(repo, new MemoryLockProvider(), new DemoCalendar(), messages, messages, [], new SlotHolds(new MemoryStore(), 'shared-test-secret', clock), clock);
  const operation = (extra: Record<string, unknown> = {}) => ({ ...request, action: 'book', operationId: randomUUID(), contact: { name: 'Marina de Exemplo', email: first.email, phone: '61991234567', whatsappConsent: false }, ...extra });
  return { repo, service, operation, advance: (ms: number) => { now += ms; } };
}

describe('First valid server selection holds the interval for five minutes', () => {
  it('allows the verified email to select without a prior board link and still protects its priority', async () => {
    const { service, repo } = setup(), snapshot = await repo.snapshot();
    const student = snapshot.students.find(s => s.id === request.studentId)!;
    student.guardianEmails = [];
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => structuredClone(snapshot));
    const hold = await service.reserve(first, request);
    expect(hold).toHaveProperty('token');
    await expect(service.reserve(second, request)).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    await service.releaseHold(first, { studentId: request.studentId, holdToken: hold.token });
    await expect(service.reserve({ email: 'admin@example.test', role: 'admin', sessionId: 'admin-session' }, request)).resolves.toHaveProperty('token');
  });
  it('protects the first selection at 14:50:05 against 14:50:30 without creating a PTSC', async () => {
    const { service, repo, advance } = setup(), save = vi.spyOn(repo, 'save');
    const hold = await service.reserve(first, request);
    expect(hold.acquiredAt).toBe('2026-11-16T17:50:05.000Z');
    expect(hold.expiresAt).toBe('2026-11-16T17:55:05.000Z');
    advance(25000);
    await expect(service.reserve(second, { ...request, studentId: 'demo-s5' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    expect((await service.availability(second, 'demo-s5', 'in_person')).find(s => s.id === request.slotId)?.available).toBe(false);
    expect((await service.availability(first, request.studentId, 'in_person')).find(s => s.id === request.slotId)?.available).toBe(true);
    expect((await service.availability(second, 'demo-s5', 'in_person')).find(s => s.id === 'demo-slot-1-1-7')?.available).toBe(true);
    expect(save).not.toHaveBeenCalled();
  });
  it('does not renew on repeated clicks and expires at the exact five-minute boundary', async () => {
    const { service, advance, operation } = setup(), hold = await service.reserve(first, request);
    advance(299999);
    const repeated = await service.reserve(first, request);
    expect(repeated.token).toBe(hold.token); expect(repeated.expiresAt).toBe(hold.expiresAt);
    await expect(service.reserve(second, { ...request, studentId: 'demo-s5' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    advance(1);
    const next = await service.reserve(second, { ...request, studentId: 'demo-s5' });
    expect(next.token).not.toBe(hold.token);
    await expect(service.execute(first, operation({ holdToken: hold.token }))).rejects.toMatchObject({ code: 'HOLD_EXPIRED' });
  });
  it('rejects missing or stolen tokens, teacher writes and release by another session', async () => {
    const { service, operation } = setup(), hold = await service.reserve(first, request);
    await expect(service.execute(first, operation())).rejects.toMatchObject({ code: 'HOLD_EXPIRED' });
    await expect(service.execute(second, operation({ studentId: 'demo-s5', holdToken: hold.token, contact: { name: 'Outro de Exemplo', email: second.email, phone: '61991234567', whatsappConsent: false } }))).rejects.toMatchObject({ code: 'HOLD_EXPIRED' });
    await expect(service.reserve({ ...first, role: 'teacher', teacherId: 'demo-t2' }, request)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await service.releaseHold({ ...first, sessionId: 'another-session' }, { studentId: request.studentId, holdToken: hold.token });
    await expect(service.reserve(second, { ...request, studentId: 'demo-s5' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    await service.releaseHold(first, { studentId: request.studentId, holdToken: hold.token });
    await expect(service.reserve(second, { ...request, studentId: 'demo-s5' })).resolves.toHaveProperty('token');
  });
  it.each([10, 19])('blocks overlap or insufficient break across formats and preserves the old hold (offset %i)', async offset => {
    const { service, operation, repo } = setup(), snapshot = repo.snapshot.bind(repo);
    vi.spyOn(repo, 'snapshot').mockImplementation(async () => {
      const data = await snapshot(), firstSlot = data.slots.find(s => s.id === 'demo-slot-1-1-4')!, next = data.slots.find(s => s.id === 'demo-slot-1-1-5')!;
      next.start = new Date(+new Date(firstSlot.start) + offset * 60000).toISOString();
      next.end = new Date(+new Date(next.start) + 15 * 60000).toISOString();
      return data;
    });
    const old = await service.reserve(first, request);
    await service.reserve(second, { studentId: 'demo-s5', slotId: 'demo-slot-1-1-4', format: 'online' });
    await expect(service.reserve(first, { ...request, slotId: 'demo-slot-1-1-5' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    expect((await service.execute(first, operation({ holdToken: old.token }))).status).toBe('active');
  });
  it('allows retry after a failed Monday write and releases the hold when explicitly abandoned', async () => {
    const { service, repo, operation } = setup(), hold = await service.reserve(first, request);
    vi.spyOn(repo, 'save').mockRejectedValueOnce(new DomainError('MONDAY_UNAVAILABLE', 503));
    await expect(service.execute(first, operation({ holdToken: hold.token }))).rejects.toMatchObject({ code: 'MONDAY_UNAVAILABLE' });
    await expect(service.reserve(second, { ...request, studentId: 'demo-s5' })).rejects.toMatchObject({ code: 'HOLD_CONFLICT' });
    await service.releaseHold(first, { studentId: request.studentId, holdToken: hold.token });
    await expect(service.reserve(second, { ...request, studentId: 'demo-s5' })).resolves.toHaveProperty('token');
  });
  it('retains the commit mutex if the five-minute hold expires during a slow Monday write', async () => {
    const { service, repo, operation, advance } = setup(), hold = await service.reserve(first, request);
    let release!: () => void, started!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; }), entered = new Promise<void>(resolve => { started = resolve; });
    const save = repo.save.bind(repo);
    vi.spyOn(repo, 'save').mockImplementationOnce(async (meeting, isNew) => { started(); await pending; return save(meeting, isNew); });
    const commit = service.execute(first, operation({ holdToken: hold.token }));
    await entered;
    advance(301000);
    const contender = service.reserve(second, { ...request, studentId: 'demo-s5' });
    // Attach rejection handling before releasing the paused writer.
    const rejected = expect(contender).rejects.toMatchObject({ code: 'CONFLICT' });
    release();
    expect((await commit).status).toBe('active');
    await rejected;
    expect((await repo.snapshot()).meetings.filter(m => m.studentId === request.studentId && m.status === 'active')).toHaveLength(1);
  });
});
