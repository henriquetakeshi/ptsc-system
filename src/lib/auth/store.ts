import { DomainError } from '../domain/model';
import { OTP_POLICY } from './policy';
export interface OtpRecord { digest: string; email: string; role?: 'guardian' | 'admin' | 'teacher'; teacherId?: string; sessionId?: string; attempts: number; expires: number }
export interface OtpSendPermit { allowed: boolean; retryAfter: number }
export interface TransientStore {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttl: number, nx?: boolean): Promise<boolean>;
  delete(key: string): Promise<void>;
  increment(key: string, ttl: number): Promise<number>;
  claimOtp(key: string, digest: string, now: number): Promise<OtpRecord | null>;
  reserveOtpSend(key: string, now: number): Promise<OtpSendPermit>;
  eval<T>(script: string, keys: string[], args: string[]): Promise<T>;
}
export class MemoryStore implements TransientStore {
  private entries = new Map<string, { value: unknown; until: number }>();
  async get<T>(key: string): Promise<T | null> {
    const row = this.entries.get(key);
    if (!row) return null;
    if (row.until <= Date.now()) { this.entries.delete(key); return null; }
    return structuredClone(row.value) as T;
  }
  async set(key: string, value: unknown, ttl: number, nx = false) {
    const existing = this.entries.get(key);
    if (nx && existing && existing.until > Date.now()) return false;
    this.entries.set(key, { value: structuredClone(value), until: Date.now() + ttl * 1000 }); return true;
  }
  async delete(key: string) { this.entries.delete(key); }
  async increment(key: string, ttl: number) {
    // Memory methods run synchronously until the first await; keep this update atomic.
    const row = this.entries.get(key), fresh = row && row.until > Date.now();
    const n = fresh ? Number(row.value) + 1 : 1;
    this.entries.set(key, { value: n, until: fresh ? row.until : Date.now() + ttl * 1000 }); return n;
  }
  async claimOtp(key: string, digest: string, now: number) {
    const row = this.entries.get(key), r = row?.value as OtpRecord | undefined;
    if (!row || row.until <= Date.now() || !r || r.expires <= now || r.attempts >= OTP_POLICY.maxAttempts) return null;
    if (r.digest !== digest) { r.attempts++; return null; }
    this.entries.delete(key); return structuredClone(r);
  }
  async reserveOtpSend(key: string, now: number): Promise<OtpSendPermit> {
    const row = this.entries.get(key);
    const recent = (row && row.until > Date.now() ? row.value as number[] : []).filter(time => time > now - OTP_POLICY.windowSeconds * 1000);
    const nextAllowed = Math.max(now, (recent.at(-1) ?? now - OTP_POLICY.cooldownSeconds * 1000) + OTP_POLICY.cooldownSeconds * 1000, recent.length >= OTP_POLICY.maxSends ? recent[0] + OTP_POLICY.windowSeconds * 1000 : now);
    if (nextAllowed > now) return { allowed: false, retryAfter: Math.ceil((nextAllowed - now) / 1000) };
    // Keep the decision and timestamp insertion synchronous, including under concurrent requests.
    recent.push(now);
    this.entries.set(key, { value: recent, until: Date.now() + OTP_POLICY.windowSeconds * 1000 });
    const next = Math.max(now + OTP_POLICY.cooldownSeconds * 1000, recent.length >= OTP_POLICY.maxSends ? recent[0] + OTP_POLICY.windowSeconds * 1000 : now);
    return { allowed: true, retryAfter: Math.ceil((next - now) / 1000) };
  }
  async eval<T>(): Promise<T> { throw new Error('Redis-only operation'); }
}
export class RedisRestStore implements TransientStore {
  constructor(private url: string, private token: string) {
    if (!url.startsWith('https://')) throw new DomainError('CONFIGURATION', 503);
  }
  private async command<T>(args: (string | number)[]) {
    const response = await fetch(this.url, { method: 'POST', headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args), signal: AbortSignal.timeout(12000), cache: 'no-store' });
    if (!response.ok) throw new DomainError('TRANSIENT_UNAVAILABLE', 503);
    const data = await response.json() as { result: T; error?: string };
    if (data.error) throw new DomainError('TRANSIENT_UNAVAILABLE', 503);
    return data.result;
  }
  async get<T>(key: string) { const raw = await this.command<string | null>(['GET', key]); return raw ? JSON.parse(raw) as T : null; }
  async set(key: string, value: unknown, ttl: number, nx = false) { return await this.command(['SET', key, JSON.stringify(value), 'EX', ttl, ...(nx ? ['NX'] : [])]) === 'OK'; }
  async delete(key: string) { await this.command(['DEL', key]); }
  async increment(key: string, ttl: number) { return this.eval<number>("local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end return n", [key], [String(ttl)]); }
  async claimOtp(key: string, digest: string, now: number) {
    const result = await this.eval<string | null>(`local raw=redis.call('GET',KEYS[1]); if not raw then return nil end local r=cjson.decode(raw); if r.expires<=tonumber(ARGV[2]) or r.attempts>=${OTP_POLICY.maxAttempts} then return nil end if r.digest~=ARGV[1] then r.attempts=r.attempts+1; local ttl=redis.call('PTTL',KEYS[1]); if ttl>0 then redis.call('SET',KEYS[1],cjson.encode(r),'PX',ttl) end return nil end redis.call('DEL',KEYS[1]); return raw`, [key], [digest, String(now)]);
    return result ? JSON.parse(result) as OtpRecord : null;
  }
  async reserveOtpSend(key: string, now: number): Promise<OtpSendPermit> {
    const result = await this.eval<[number, number]>(`local now=tonumber(ARGV[1]); local window=tonumber(ARGV[2]); local cooldown=tonumber(ARGV[3]); local limit=tonumber(ARGV[4]); local raw=redis.call('GET',KEYS[1]); local recent={}; if raw then for _,t in ipairs(cjson.decode(raw)) do if t>now-window then table.insert(recent,t) end end end local nextAllowed=now; if #recent>0 then nextAllowed=math.max(nextAllowed,recent[#recent]+cooldown) end if #recent>=limit then nextAllowed=math.max(nextAllowed,recent[1]+window) end if nextAllowed>now then return {0,math.ceil((nextAllowed-now)/1000)} end table.insert(recent,now); redis.call('SET',KEYS[1],cjson.encode(recent),'PX',window); local next=now+cooldown; if #recent>=limit then next=math.max(next,recent[1]+window) end return {1,math.ceil((next-now)/1000)}`, [key], [String(now), String(OTP_POLICY.windowSeconds * 1000), String(OTP_POLICY.cooldownSeconds * 1000), String(OTP_POLICY.maxSends)]);
    return { allowed: result[0] === 1, retryAfter: result[1] };
  }
  async eval<T>(script: string, keys: string[], args: string[]): Promise<T> { return this.command<T>(['EVAL', script, keys.length, ...keys, ...args]); }
}
