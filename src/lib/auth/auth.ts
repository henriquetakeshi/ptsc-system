import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { DomainError, type Actor, type Clock, type MessageService, type Role } from '../domain/model';
import { systemClock } from '../domain/time';
import { emailSchema } from '../domain/validation';
import type { OtpRecord, TransientStore } from './store';
import { OTP_POLICY } from './policy';
import { validStaffPasswordHash, verifyStaffPassword, type StaffPasswords } from './staff-password';
import { z } from 'zod';
const staffLoginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(256) }).strict();
interface SessionRecord extends Actor { expires: number; created: number; area: 'guardian' | 'admin'; credentialVersion?: string }
export class AuthService {
  constructor(private store: TransientStore, private secret: string, private email: MessageService, private resolve: (email: string, area: 'guardian' | 'admin') => Promise<{ role: Role; teacherId?: string } | null>, private demo: boolean, private clock: Clock = systemClock, private staffPasswords?: StaffPasswords) {}
  hash(value: string) { return createHmac('sha256', this.secret).update(value).digest('hex'); }
  async rate(key: string, limit: number, seconds: number) { if (await this.store.increment(`ptsc:rate:${this.hash(key)}`, seconds) > limit) throw new DomainError('RATE_LIMIT', 429); }
  async loginStaff(input: unknown, ip: string) {
    const parsed = staffLoginSchema.safeParse(input);
    if (!parsed.success) throw new DomainError('VALIDATION', 422);
    const { email, password } = parsed.data;
    if (!validStaffPasswordHash(this.staffPasswords?.admin) || !validStaffPasswordHash(this.staffPasswords?.teacher)) throw new DomainError('CONFIGURATION', 503);
    try { await this.rate(`staff-origin:${ip}`, 30, 900); await this.rate(`staff-email:${email}`, 5, 900); }
    catch (error) { if (error instanceof DomainError && error.code === 'RATE_LIMIT') throw new DomainError('STAFF_LOGIN_RATE_LIMIT', 429, 900); throw error; }
    const identity = await this.resolve(email, 'admin');
    // Unknown emails still perform a password derivation and receive the same 401 response.
    const encoded = identity?.role === 'teacher' ? this.staffPasswords.teacher : this.staffPasswords.admin;
    const correct = await verifyStaffPassword(password, encoded);
    if (!correct || !identity || identity.role !== 'admin' && identity.role !== 'teacher') throw new DomainError('STAFF_LOGIN_INVALID', 401);
    return this.createSession(email, 'admin', identity);
  }
  async request(emailInput: unknown, area: 'guardian' | 'admin', ip: string, actor?: Actor) {
    if (area === 'admin' && !actor) throw new DomainError('STAFF_PASSWORD_REQUIRED', 400);
    const parsed = emailSchema.safeParse(emailInput);
    if (!parsed.success) throw new DomainError('VALIDATION', 422);
    const email = parsed.data;
    await this.rate(`request:${ip}`, 12, 900);
    // One atomic rolling-hour quota per email, shared by guardian login and contact verification.
    const permit = await this.store.reserveOtpSend(`ptsc:otp-sends:${this.hash(email)}`, +this.clock.now());
    if (!permit.allowed) throw new DomainError('RATE_LIMIT', 429, permit.retryAfter);
    const id = randomBytes(32).toString('hex'), code = String(randomInt(100000, 1000000));
    const identity = actor ? { role: actor.role, teacherId: actor.teacherId } : await this.resolve(email, area);
    const record: OtpRecord = { digest: this.hash(`${id}:${code}`), email, ...identity, sessionId: actor?.sessionId, attempts: 0, expires: +this.clock.now() + OTP_POLICY.expiresSeconds * 1000 };
    await this.store.set(`ptsc:otp:${id}`, record, OTP_POLICY.expiresSeconds);
    // Only resolved identities receive a usable challenge.
    if (identity) {
      try { await this.email.otp(email, code, id, identity.role === 'teacher' ? 'en' : 'pt'); }
      catch { await this.store.delete(`ptsc:otp:${id}`); throw new DomainError('EMAIL_UNAVAILABLE', 503); }
    }
    return { challengeId: id, ...(this.demo && identity ? { demoCode: code } : {}), expiresIn: OTP_POLICY.expiresSeconds, retryAfter: permit.retryAfter };
  }
  async verify(id: string, code: string, ip: string, area: 'guardian' | 'admin', actor?: Actor) {
    if (area === 'admin' && !actor) throw new DomainError('OTP_INVALID', 401);
    await this.rate(`verify:${ip}`, 40, 900);
    if (!/^[a-f0-9]{64}$/.test(id) || !/^\d{6}$/.test(code)) throw new DomainError('OTP_INVALID', 401);
    const r = await this.store.claimOtp(`ptsc:otp:${id}`, this.hash(`${id}:${code}`), +this.clock.now());
    if (!r || !r.role || r.sessionId !== actor?.sessionId) throw new DomainError('OTP_INVALID', 401);
    if (actor) return { proof: this.contactProof(r.email, actor), email: r.email };
    const identity = await this.resolve(r.email, area);
    if (!identity || identity.role !== r.role) throw new DomainError('OTP_INVALID', 401);
    return this.createSession(r.email, area, identity);
  }
  private async createSession(email: string, area: 'guardian' | 'admin', identity: { role: Role; teacherId?: string }) {
    const token = randomBytes(32).toString('hex'), now = +this.clock.now();
    const credentialVersion = area === 'admin' && (identity.role === 'admin' || identity.role === 'teacher') && this.staffPasswords ? this.hash(`staff:${identity.role}:${this.staffPasswords[identity.role]}`) : undefined;
    const session: SessionRecord = { email, ...identity, sessionId: randomBytes(16).toString('hex'), area, created: now, expires: now + 2 * 3600000, ...(credentialVersion ? { credentialVersion } : {}) };
    await this.store.set(`ptsc:session:${this.hash(token)}`, session, 7200);
    return { token, actor: session };
  }
  async session(token: string | undefined) {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
    const r = await this.store.get<SessionRecord>(`ptsc:session:${this.hash(token)}`);
    if (!r || r.expires <= +this.clock.now()) return null;
    const identity = await this.resolve(r.email, r.area);
    if (!identity || identity.role !== r.role || identity.teacherId !== r.teacherId) return null;
    if (r.area === 'admin' && (r.role !== 'admin' && r.role !== 'teacher' || !this.staffPasswords || r.credentialVersion !== this.hash(`staff:${r.role}:${this.staffPasswords[r.role]}`))) return null;
    return r;
  }
  async logout(token: string) { await this.store.delete(`ptsc:session:${this.hash(token)}`); }
  async renew(token: string) {
    const actor = await this.session(token);
    if (!actor) throw new DomainError('UNAUTHENTICATED', 401);
    const result = await this.createSession(actor.email, actor.area, actor);
    await this.logout(token); return result;
  }
  private contactProof(email: string, actor: Actor) {
    const payload = Buffer.from(JSON.stringify({ email, sessionId: actor.sessionId, expires: +this.clock.now() + 600000 })).toString('base64url');
    return `${payload}.${this.hash(payload)}`;
  }
  verifyContact = (proof: string | undefined, email: string, actor: Actor) => {
    if (!proof) return false;
    try {
      const [payload, signature] = proof.split('.'), expected = this.hash(payload);
      if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
      const r = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { email: string; sessionId: string; expires: number };
      return r.email === email && r.sessionId === actor.sessionId && r.expires > +this.clock.now();
    } catch { return false; }
  };
}
