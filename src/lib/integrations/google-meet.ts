import 'server-only';
import { DomainError } from '../domain/model';

export interface MeetSpace { name: string; meetingUri: string; meetingCode?: string; config: { accessType?: string; entryPointAccess?: string } }
export const MEET_ACCESS_MASK = 'config.accessType,config.entryPointAccess';
export const MEET_SETTINGS_SCOPE = 'https://www.googleapis.com/auth/meetings.space.settings';
const base = 'https://meet.googleapis.com/v2/';
export function meetingCode(url: string) {
  const match = /^https:\/\/meet\.google\.com\/([a-z]+-[a-z]+-[a-z]+)$/.exec(url);
  if (!match) throw new DomainError('MEET_LINK_INVALID', 503);
  return match[1];
}
export const openSpace = (space: MeetSpace) => space.config.accessType === 'OPEN' && space.config.entryPointAccess === 'ALL';

/** Changes only admission settings. Never creates rooms, changes members, or ends a conference. */
export class GoogleMeetAccess {
  private async call(path: string, token: string, method = 'GET', body?: unknown): Promise<MeetSpace> {
    let response: Response;
    try { response = await fetch(base + path, { method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000), redirect: 'error', cache: 'no-store' }); }
    catch { throw new DomainError('MEET_UNAVAILABLE', 503); }
    let payload;
    try { payload = await response.json(); } catch { throw new DomainError('MEET_INVALID_RESPONSE', 503); }
    if (!response.ok) {
      const reason = payload.error?.details?.find((d: { reason?: string }) => d.reason)?.reason;
      const code = response.status === 401 ? 'MEET_AUTH_REQUIRED' : reason === 'ACCESS_TOKEN_SCOPE_INSUFFICIENT' ? 'MEET_SCOPE_REQUIRED' : reason === 'SERVICE_DISABLED' ? 'MEET_API_DISABLED' : response.status === 403 ? 'MEET_PERMISSION_DENIED' : response.status === 404 ? 'MEET_NOT_FOUND' : response.status === 429 ? 'MEET_RATE_LIMITED' : 'MEET_UNAVAILABLE';
      throw new DomainError(code, 503);
    }
    return payload as MeetSpace;
  }
  private validate(space: MeetSpace, url: string, expectedName?: string) {
    if (!space || typeof space.name !== 'string' || !/^spaces\/[A-Za-z0-9_-]{1,128}$/.test(space.name) || space.meetingUri !== url || space.meetingCode && space.meetingCode !== meetingCode(url) || expectedName && space.name !== expectedName || !space.config) throw new DomainError('MEET_IDENTITY_MISMATCH', 503);
    return space;
  }
  async inspect(url: string, token: string) {
    return this.validate(await this.call('spaces/' + meetingCode(url), token), url);
  }
  async ensureOpen(url: string, token: string) {
    const before = await this.inspect(url, token);
    if (openSpace(before)) return { before, after: before, changed: false };
    // The typeable meeting code is an alias for GET only. PATCH uses the verified canonical name.
    await this.call(before.name + '?updateMask=' + encodeURIComponent(MEET_ACCESS_MASK), token, 'PATCH', { config: { accessType: 'OPEN', entryPointAccess: 'ALL' } });
    const after = this.validate(await this.call(before.name, token), url, before.name);
    if (!openSpace(after)) throw new DomainError('MEET_ACCESS_UNCONFIRMED', 503);
    return { before, after, changed: true };
  }
}
