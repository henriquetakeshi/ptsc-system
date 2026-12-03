import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '@/lib/auth/auth';
import { MemoryStore } from '@/lib/auth/store';
import { hashStaffPassword, validStaffPasswordHash, verifyStaffPassword, type StaffPasswords } from '@/lib/auth/staff-password';
import { DemoMessages } from '@/lib/integrations/demo';
import { initialStaffPasswordEnvironment } from '../scripts/lib/initial-staff-password.mjs';
import { resolveStaffIdentity } from '@/lib/auth/staff-authorization';

const testPasswords = { admin: 'fictional-admin-password', teacher: 'fictional-teacher-password' };
let original: StaffPasswords;
beforeAll(async () => { original = { admin: await hashStaffPassword(testPasswords.admin), teacher: await hashStaffPassword(testPasswords.teacher) }; });
afterEach(() => vi.useRealTimers());
describe('Staff password authentication', () => {
  let config: StaffPasswords, auth: AuthService, store: MemoryStore, messages: DemoMessages, authorized: boolean;
  beforeEach(() => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-11-18T15:00:00-03:00'));
    config = { ...original }; store = new MemoryStore(); messages = new DemoMessages(); authorized = true;
    auth = new AuthService(store, 'staff-tests-secret-long-enough', messages, async (email, area) => {
      if (area === 'guardian') return { role: 'guardian' };
      if (!authorized) return null;
      if (email === 'admin@example.test') return { role: 'admin' };
      if (email === 'teacher@example.test') return { role: 'teacher', teacherId: 'canonical-id' };
      return null;
    }, false, undefined, config);
  });
  it('uses random salts and verifies an exact password with bounded scrypt parameters', async () => {
    const another = await hashStaffPassword(testPasswords.admin);
    expect(another).not.toBe(original.admin); expect(validStaffPasswordHash(another)).toBe(true);
    expect(await verifyStaffPassword(testPasswords.admin, another)).toBe(true);
    expect(await verifyStaffPassword(testPasswords.admin + ' ', another)).toBe(false);
    expect(validStaffPasswordHash(another.replace('32768', '999999999'))).toBe(false);
    expect(validStaffPasswordHash('plaintext')).toBe(false);
  });
  it('logs in an authorized administrator with normalized email and never sends an OTP', async () => {
    const otp = vi.spyOn(messages, 'otp'), r = await auth.loginStaff({ email: ' ADMIN@EXAMPLE.TEST ', password: testPasswords.admin }, 'ip');
    expect(r.token).toMatch(/^[a-f0-9]{64}$/); expect(r.actor).toMatchObject({ email: 'admin@example.test', role: 'admin', area: 'admin' });
    expect((await auth.session(r.token))?.role).toBe('admin'); expect(otp).not.toHaveBeenCalled();
    expect(JSON.stringify(r)).not.toContain(testPasswords.admin); expect(JSON.stringify(r)).not.toContain(original.admin);
  });
  it('resolves the teacher identity and prevents cross-role password escalation', async () => {
    await expect(auth.loginStaff({ email: 'admin@example.test', password: testPasswords.teacher }, 'ip')).rejects.toMatchObject({ code: 'STAFF_LOGIN_INVALID' });
    await expect(auth.loginStaff({ email: 'teacher@example.test', password: testPasswords.admin }, 'ip')).rejects.toMatchObject({ code: 'STAFF_LOGIN_INVALID' });
    const r = await auth.loginStaff({ email: 'teacher@example.test', password: testPasswords.teacher }, 'ip');
    expect(r.actor).toMatchObject({ role: 'teacher', teacherId: 'canonical-id' });
    expect((await auth.session(r.token))?.teacherId).toBe('canonical-id');
  });
  it('uses the same failure code for unknown emails and wrong passwords', async () => {
    for (const email of ['unknown@example.test', 'admin@example.test']) await expect(auth.loginStaff({ email, password: 'incorrect' }, 'ip')).rejects.toMatchObject({ code: 'STAFF_LOGIN_INVALID', status: 401 });
    await expect(auth.loginStaff({ email: 'unknown@example.test', password: testPasswords.admin }, 'ip')).rejects.toMatchObject({ code: 'STAFF_LOGIN_INVALID' });
    await expect(auth.loginStaff({ email: 'admin@example.test', password: testPasswords.admin, role: 'admin' }, 'ip')).rejects.toMatchObject({ code: 'VALIDATION' });
  });
  it('limits attempts per normalized email across origins and expires that limit after fifteen minutes', async () => {
    for (let i = 0; i < 5; i++) await expect(auth.loginStaff({ email: 'ADMIN@example.test', password: 'wrong' }, 'ip-' + i)).rejects.toMatchObject({ code: 'STAFF_LOGIN_INVALID' });
    await expect(auth.loginStaff({ email: 'admin@example.test', password: testPasswords.admin }, 'another')).rejects.toMatchObject({ code: 'STAFF_LOGIN_RATE_LIMIT', status: 429, retryAfter: 900 });
    vi.advanceTimersByTime(900000);
    expect(await auth.loginStaff({ email: 'admin@example.test', password: testPasswords.admin }, 'ip')).toHaveProperty('token');
  });
  it('checks the origin quota before doing password work for another email', async () => {
    for (let i = 0; i < 30; i++) await store.increment('ptsc:rate:' + auth.hash('staff-origin:limited'), 900);
    await expect(auth.loginStaff({ email: 'fresh@example.test', password: 'wrong' }, 'limited')).rejects.toMatchObject({ code: 'STAFF_LOGIN_RATE_LIMIT' });
  });
  it('renews sessions and rejects inconsistent credentials or removed authorization', async () => {
    const r = await auth.loginStaff({ email: 'admin@example.test', password: testPasswords.admin }, 'ip');
    const renewed = await auth.renew(r.token); expect(await auth.session(r.token)).toBeNull();
    expect(await auth.session(renewed.token)).not.toBeNull();
    config.admin = await hashStaffPassword('replacement-fictional-password');
    expect(await auth.session(renewed.token)).toBeNull();
    config.admin = original.admin;
    const next = await auth.loginStaff({ email: 'teacher@example.test', password: testPasswords.teacher }, 'ip');
    authorized = false; expect(await auth.session(next.token)).toBeNull();
  });
  it('expires after two hours and does not accept an old OTP staff session', async () => {
    const r = await auth.loginStaff({ email: 'admin@example.test', password: testPasswords.admin }, 'ip');
    vi.advanceTimersByTime(7200001); expect(await auth.session(r.token)).toBeNull();
    const token = 'a'.repeat(64);
    await store.set('ptsc:session:' + auth.hash(token), { email: 'admin@example.test', role: 'admin', area: 'admin', sessionId: 'old', expires: Date.now() + 7200000, created: Date.now() }, 7200);
    expect(await auth.session(token)).toBeNull();
  });
  it('fails closed for missing or malformed server password hashes', async () => {
    config.admin = '';
    await expect(auth.loginStaff({ email: 'admin@example.test', password: testPasswords.admin }, 'ip')).rejects.toMatchObject({ code: 'CONFIGURATION' });
  });
});

describe('Fixed credentials and staff authorizations', () => {
  it('fills a blank initial hash while preserving the other environment bytes', () => {
    const before = 'DEMO_MODE=true\r\nSTAFF_ADMIN_PASSWORD_HASH=""\r\nOTHER_SETTING=keep-me\r\n';
    expect(initialStaffPasswordEnvironment(before, 'STAFF_ADMIN_PASSWORD_HASH', 'initial-digest')).toBe('DEMO_MODE=true\r\nSTAFF_ADMIN_PASSWORD_HASH=initial-digest\r\nOTHER_SETTING=keep-me\r\n');
    expect(initialStaffPasswordEnvironment('DEMO_MODE=true', 'STAFF_TEACHER_PASSWORD_HASH', 'teacher-digest')).toBe('DEMO_MODE=true\nSTAFF_TEACHER_PASSWORD_HASH=teacher-digest\n');
  });
  it('refuses to replace any configured credential, including spaced or exported entries', () => {
    for (const line of ['STAFF_ADMIN_PASSWORD_HASH=existing-digest', ' STAFF_ADMIN_PASSWORD_HASH = "existing-digest"', 'export STAFF_ADMIN_PASSWORD_HASH=existing-digest']) {
      expect(() => initialStaffPasswordEnvironment(line, 'STAFF_ADMIN_PASSWORD_HASH', 'replacement')).toThrow('STAFF_PASSWORD_FIXED');
    }
    expect(() => initialStaffPasswordEnvironment('STAFF_ADMIN_PASSWORD_HASH=\nSTAFF_ADMIN_PASSWORD_HASH=', 'STAFF_ADMIN_PASSWORD_HASH', 'new')).toThrow('DUPLICATE_CONFIGURATION');
  });
  it('gives administration precedence over a teacher entry and does not require teacher lookup for admin', async () => {
    const teachers = vi.fn().mockResolvedValue([{ id: 'teacher-id', email: 'dual@example.test' }]);
    expect(await resolveStaffIdentity('dual@example.test', ['dual@example.test'], ['dual@example.test'], teachers)).toEqual({ role: 'admin' });
    expect(teachers).not.toHaveBeenCalled();
    expect(await resolveStaffIdentity('dual@example.test', [], ['dual@example.test'], teachers)).toEqual({ role: 'teacher', teacherId: 'teacher-id' });
    expect(await resolveStaffIdentity('unknown@example.test', [], [], teachers)).toBeNull();
  });
  it('requires a unique canonical identity for teacher authorization', async () => {
    for (const canonical of [[], [{ id: 'one', email: 'teacher@example.test' }, { id: 'two', email: 'teacher@example.test' }]]) {
      expect(await resolveStaffIdentity('teacher@example.test', [], ['teacher@example.test'], async () => canonical)).toBeNull();
    }
  });
  it('applies promotion and demotion with the correct fixed password and invalidates the previous role session', async () => {
    const admins: string[] = [], teacherEmails = ['dual@example.test'];
    const auth = new AuthService(new MemoryStore(), 'roles-tests-secret', new DemoMessages(), async email => resolveStaffIdentity(email, admins, teacherEmails, async () => [{ id: 'canonical', email: 'dual@example.test' }]), false, undefined, original);
    const teacher = await auth.loginStaff({ email: 'dual@example.test', password: testPasswords.teacher }, 'ip');
    admins.push('dual@example.test');
    expect(await auth.session(teacher.token)).toBeNull();
    await expect(auth.loginStaff({ email: 'dual@example.test', password: testPasswords.teacher }, 'ip')).rejects.toMatchObject({ code: 'STAFF_LOGIN_INVALID' });
    const admin = await auth.loginStaff({ email: 'dual@example.test', password: testPasswords.admin }, 'ip');
    expect(admin.actor.role).toBe('admin');
    admins.length = 0;
    expect(await auth.session(admin.token)).toBeNull();
    expect((await auth.loginStaff({ email: 'dual@example.test', password: testPasswords.teacher }, 'ip')).actor.role).toBe('teacher');
  });
});
