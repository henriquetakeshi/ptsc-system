import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '@/lib/auth/auth';
import { MemoryStore } from '@/lib/auth/store';
import { DemoMessages } from '@/lib/integrations/demo';
describe('OTP and sessions', () => {
  let auth: AuthService;
  beforeEach(() => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-11-13T10:00:00Z'));
    auth = new AuthService(new MemoryStore(), 'test-secret-long-enough-to-prevent-guessing', new DemoMessages(), async (email, area) => area === 'guardian' ? { role: 'guardian' } : email === 'admin@example.test' ? { role: 'admin' } : null, true);
  });
  it('single use, server session and expiration', async () => {
    const r = await auth.request('FAMILIA@example.test', 'guardian', 'ip');
    const verified = await auth.verify(r.challengeId, r.demoCode!, 'ip', 'guardian');
    expect('token' in verified).toBe(true);
    if (!('token' in verified)) return;
    expect((await auth.session(verified.token))?.email).toBe('familia@example.test');
    await expect(auth.verify(r.challengeId, r.demoCode!, 'ip', 'guardian')).rejects.toMatchObject({ code: 'OTP_INVALID' });
    vi.advanceTimersByTime(7200001); expect(await auth.session(verified.token)).toBeNull();
  });
  it('expires codes and enforces resend cooldown', async () => {
    const r = await auth.request('familia@example.test', 'guardian', 'ip');
    await expect(auth.request('familia@example.test', 'guardian', 'ip')).rejects.toMatchObject({ code: 'RATE_LIMIT' });
    vi.advanceTimersByTime(300001);
    await expect(auth.verify(r.challengeId, r.demoCode!, 'ip', 'guardian')).rejects.toMatchObject({ code: 'OTP_INVALID' });
  });
  it('limits three guesses and rejects replay', async () => {
    const r = await auth.request('familia@example.test', 'guardian', 'ip');
    for (let i = 0; i < 3; i++) await expect(auth.verify(r.challengeId, '000000', 'ip', 'guardian')).rejects.toMatchObject({ code: 'OTP_INVALID' });
    await expect(auth.verify(r.challengeId, r.demoCode!, 'ip', 'guardian')).rejects.toMatchObject({ code: 'OTP_INVALID' });
  });
  it('accepts the third attempt when only the first two were incorrect', async () => {
    const r = await auth.request('familia@example.test', 'guardian', 'ip');
    for (let i = 0; i < 2; i++) await expect(auth.verify(r.challengeId, '000000', 'ip', 'guardian')).rejects.toMatchObject({ code: 'OTP_INVALID' });
    expect(await auth.verify(r.challengeId, r.demoCode!, 'ip', 'guardian')).toHaveProperty('token');
  });
  it('enforces five-minute cooldown and three requests per rolling hour across login areas and sessions', async () => {
    const actor = { email: 'old@example.test', role: 'guardian' as const, sessionId: 's1' };
    const first = await auth.request('familia@example.test', 'guardian', 'ip');
    expect(first.retryAfter).toBe(300);
    vi.advanceTimersByTime(299999);
    await expect(auth.request('FAMILIA@example.test', 'guardian', 'ip2')).rejects.toMatchObject({ code: 'RATE_LIMIT', retryAfter: 1 });
    vi.advanceTimersByTime(1);
    await auth.request('familia@example.test', 'guardian', 'ip');
    vi.advanceTimersByTime(300000);
    const third = await auth.request('familia@example.test', 'guardian', 'ip', actor);
    expect(third.retryAfter).toBe(3000);
    vi.advanceTimersByTime(300000);
    await expect(auth.request('familia@example.test', 'guardian', 'ip')).rejects.toMatchObject({ code: 'RATE_LIMIT', retryAfter: 2700 });
    vi.advanceTimersByTime(2699999);
    await expect(auth.request('familia@example.test', 'guardian', 'ip')).rejects.toMatchObject({ code: 'RATE_LIMIT', retryAfter: 1 });
    vi.advanceTimersByTime(1);
    await auth.request('familia@example.test', 'guardian', 'ip');
    vi.advanceTimersByTime(300000);
    await auth.request('familia@example.test', 'guardian', 'ip');
    vi.advanceTimersByTime(300000);
    await auth.request('familia@example.test', 'guardian', 'ip');
    vi.advanceTimersByTime(300000);
    await expect(auth.request('familia@example.test', 'guardian', 'ip')).rejects.toMatchObject({ code: 'RATE_LIMIT' });
  });
  it('reserves the send quota atomically under simultaneous requests', async () => {
    const results = await Promise.allSettled(Array.from({ length: 6 }, (_, i) => auth.request('familia@example.test', 'guardian', `ip-${i}`)));
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1);
  });
  it('blocks staff OTP login for all emails and prevents guardian OTP from becoming a staff session', async () => {
    await expect(auth.request('unknown@example.test', 'admin', 'ip')).rejects.toMatchObject({ code: 'STAFF_PASSWORD_REQUIRED' });
    await expect(auth.request('admin@example.test', 'admin', 'ip')).rejects.toMatchObject({ code: 'STAFF_PASSWORD_REQUIRED' });
    const r = await auth.request('admin@example.test', 'guardian', 'ip');
    await expect(auth.verify(r.challengeId, r.demoCode!, 'ip', 'admin')).rejects.toMatchObject({ code: 'OTP_INVALID' });
    const guardian = await auth.verify(r.challengeId, r.demoCode!, 'ip', 'guardian');
    expect('actor' in guardian && guardian.actor.role).toBe('guardian');
  });
  it('rotates session on renewal and revokes on logout', async () => {
    const r = await auth.request('familia@example.test', 'guardian', 'ip');
    const v = await auth.verify(r.challengeId, r.demoCode!, 'ip', 'guardian');
    if (!('token' in v)) throw new Error('No session');
    const renewed = await auth.renew(v.token); expect(await auth.session(v.token)).toBeNull();
    expect(await auth.session(renewed.token)).not.toBeNull(); await auth.logout(renewed.token); expect(await auth.session(renewed.token)).toBeNull();
  });
  it('contact proof is email- and session-bound and expires', async () => {
    const actor = { email: 'familia@example.test', role: 'guardian' as const, sessionId: 's1' };
    const r = await auth.request('new@example.test', 'guardian', 'ip', actor);
    const v = await auth.verify(r.challengeId, r.demoCode!, 'ip', 'guardian', actor);
    if (!('proof' in v)) throw new Error('No proof');
    expect(auth.verifyContact(v.proof, 'new@example.test', actor)).toBe(true);
    expect(auth.verifyContact(v.proof, 'other@example.test', actor)).toBe(false);
    expect(auth.verifyContact(v.proof, 'new@example.test', { ...actor, sessionId: 's2' })).toBe(false);
    vi.advanceTimersByTime(600001); expect(auth.verifyContact(v.proof, 'new@example.test', actor)).toBe(false);
  });
  it('retains English OTP for teacher contact verification after password login', async () => {
    const messages = new DemoMessages(), send = vi.spyOn(messages, 'otp');
    const actor = { email: 'teacher@example.test', role: 'teacher' as const, teacherId: 'teacher-id', sessionId: 'teacher-session' };
    const teacherAuth = new AuthService(new MemoryStore(), 'secret-for-tests', messages, async () => ({ role: 'teacher', teacherId: 'teacher-id' }), true);
    const r = await teacherAuth.request('teacher@example.test', 'admin', 'teacher-ip', actor);
    expect(send).toHaveBeenCalledWith('teacher@example.test', r.demoCode, r.challengeId, 'en');
    const result = await teacherAuth.verify(r.challengeId, r.demoCode!, 'teacher-ip', 'admin', actor);
    expect(result).toHaveProperty('proof');
  });
});
