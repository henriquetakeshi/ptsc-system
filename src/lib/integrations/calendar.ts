import 'server-only';
import { createHash } from 'node:crypto';
import { DomainError, type CalendarService, type Meeting, type MeetAccessResult, type Student, type Teacher } from '../domain/model';
import { TIME_ZONE } from '../domain/time';
import { participantKey } from '../domain/co-teaching';
import { joinTeacherNames, participantTeacherNames } from '../domain/teacher-names';
import { GoogleMeetAccess, openSpace } from './google-meet';
interface GoogleEvent { id: string; status?: string; hangoutLink?: string; conferenceData?: { createRequest?: { status?: { statusCode: string } } }; extendedProperties?: { private?: { ptscId?: string; ptscOperationId?: string; ptscParticipants?: string } } }
export class GoogleCalendarService implements CalendarService {
  private meet = new GoogleMeetAccess();
  constructor(private config: { calendarId: string; clientId: string; clientSecret: string; refreshToken: string }) {}
  private async token() {
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: this.config.clientId, client_secret: this.config.clientSecret, refresh_token: this.config.refreshToken, grant_type: 'refresh_token' }), signal: AbortSignal.timeout(15000), cache: 'no-store' });
    if (!r.ok) throw new DomainError('CALENDAR_UNAVAILABLE', 503);
    const body = await r.json() as { access_token?: string };
    if (!body.access_token) throw new DomainError('CALENDAR_UNAVAILABLE', 503);
    return body.access_token;
  }
  async sync(m: Meeting, s: Student, t: Teacher, additional: Teacher[] = []) {
    const token = await this.token(), base = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(this.config.calendarId)}/events`;
    // Google supports base32hex IDs; hex is a valid subset. Deterministic identity makes timeouts retryable.
    const generation = [...m.history].reverse().find(h => h.action === 'book' || h.previous?.format === 'in_person' && h.action !== 'cancel')?.operationId ?? 'legacy';
    const id = m.eventId ?? createHash('sha256').update(`ptsc:${m.id}:${generation}`).digest('hex');
    const operationId = m.history.at(-1)?.operationId ?? 'legacy';
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const call = (url: string, method: string, body?: unknown) => fetch(url, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000), cache: 'no-store' });
    const existing = await call(`${base}/${id}`, 'GET');
    if (m.status === 'cancelled' || m.format === 'in_person') {
      if (existing.ok) { const r = await call(`${base}/${id}?sendUpdates=all`, 'DELETE'); if (!r.ok && r.status !== 410 && r.status !== 404) throw new DomainError('CALENDAR_UNAVAILABLE', 503); }
      else if (existing.status !== 404 && existing.status !== 410) throw new DomainError('CALENDAR_UNAVAILABLE', 503);
      return { state: 'sent' as const };
    }
    const body = {
      summary: `PTSC · ${s.name}`, description: `${s.session} · ${m.campus ?? s.campus} · ${joinTeacherNames(participantTeacherNames(m, [t, ...additional]))}`,
      start: { dateTime: m.start, timeZone: TIME_ZONE }, end: { dateTime: m.end, timeZone: TIME_ZONE },
      attendees: [...new Set([m.contact.email, t.email, ...additional.map(t => t.email)])].map(email => ({ email })),
      extendedProperties: { private: { ptscId: m.id, ptscOperationId: operationId, ...(m.teachingRule ? { ptscParticipants: participantKey(m) } : {}) } },
      conferenceData: { createRequest: { requestId: createHash('sha256').update(`${m.id}:${m.history.at(-1)?.operationId}`).digest('hex'), conferenceSolutionKey: { type: 'hangoutsMeet' } } }
    };
    let response: Response;
    if (existing.ok) {
      const current = await existing.json() as GoogleEvent;
      if (current.extendedProperties?.private?.ptscId !== m.id) throw new DomainError('CALENDAR_UNAVAILABLE', 503);
      if (current.status === 'cancelled') throw new DomainError('CALENDAR_UNAVAILABLE', 503);
      if (current.extendedProperties.private?.ptscOperationId === operationId && (!m.teachingRule || current.extendedProperties.private.ptscParticipants === participantKey(m))) response = new Response(JSON.stringify(current), { status: 200 });
      else response = await call(`${base}/${id}?conferenceDataVersion=1&sendUpdates=all`, 'PATCH', { ...body, ...(current.hangoutLink ? { conferenceData: undefined } : {}) });
    } else if (existing.status === 404 || existing.status === 410) {
      // A deleted Google event ID cannot be reused; switching back online uses a new deterministic generation.
      const eventId = existing.status === 410 ? createHash('sha256').update(`${m.id}:${m.history.at(-1)?.operationId}`).digest('hex') : id;
      response = await call(`${base}?conferenceDataVersion=1&sendUpdates=all`, 'POST', { id: eventId, ...body });
      if (response.status === 409) response = await call(`${base}/${eventId}`, 'GET');
    } else throw new DomainError('CALENDAR_UNAVAILABLE', 503);
    if (!response.ok) throw new DomainError('CALENDAR_UNAVAILABLE', 503);
    const event = await response.json() as GoogleEvent;
    if (event.extendedProperties?.private?.ptscId !== m.id || event.extendedProperties.private.ptscOperationId !== operationId) throw new DomainError('CALENDAR_UNAVAILABLE', 503);
    if (!event.hangoutLink || !/^https:\/\/meet\.google\.com\/[a-z-]+$/.test(event.hangoutLink)) return { eventId: event.id, state: 'pending' as const };
    try {
      const { after } = await this.meet.ensureOpen(event.hangoutLink, token);
      return { eventId: event.id, meetUrl: event.hangoutLink, state: 'sent' as const, meetAccess: { state: 'confirmed' as const, spaceName: after.name, accessType: after.config.accessType, entryPointAccess: after.config.entryPointAccess, checkedAt: new Date().toISOString() } };
    } catch (error) {
      // Keep the original event and URL for recovery; notifications wait for confirmed admission.
      return { eventId: event.id, meetUrl: event.hangoutLink, state: 'pending' as const, meetAccess: { state: 'failed' as const, code: error instanceof DomainError ? error.code : 'MEET_UNAVAILABLE', checkedAt: new Date().toISOString() } };
    }
  }

  /** Maintenance: Calendar GET only; the only possible write is a narrow Meet settings PATCH. */
  async access(m: Meeting, dryRun: boolean): Promise<MeetAccessResult> {
    const checkedAt = new Date().toISOString();
    if (m.status !== 'active' || m.format !== 'online') return { status: 'skipped', code: 'NOT_ACTIVE_ONLINE', linkPreserved: true, checkedAt };
    if (!m.eventId || !m.meetUrl) return { status: 'failed', code: 'MISSING_EVENT_OR_LINK', linkPreserved: true, checkedAt };
    try {
      const token = await this.token();
      const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(this.config.calendarId)}/events/${encodeURIComponent(m.eventId)}?fields=id,status,hangoutLink,start,end,attendees,extendedProperties,visibility,conferenceData`;
      const readEvent = async () => {
        const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000), redirect: 'error', cache: 'no-store' });
        if (!r.ok) throw new DomainError('CALENDAR_UNAVAILABLE', 503);
        const e = await r.json();
        if (e.id !== m.eventId || e.status === 'cancelled' || e.hangoutLink !== m.meetUrl || e.extendedProperties?.private?.ptscId !== m.id || +new Date(e.start?.dateTime) !== +new Date(m.start) || +new Date(e.end?.dateTime) !== +new Date(m.end)) throw new DomainError('MEET_EVENT_IDENTITY_MISMATCH', 503);
        return e;
      };
      const original = await readEvent();
      const fingerprint = (e: typeof original) => JSON.stringify({ id: e.id, status: e.status, link: e.hangoutLink, start: e.start, end: e.end, attendees: e.attendees, private: e.extendedProperties, visibility: e.visibility, conferenceData: e.conferenceData });
      if (dryRun) {
        const before = await this.meet.inspect(m.meetUrl, token);
        return { status: openSpace(before) ? 'already_open' : 'would_update', spaceName: before.name, before: before.config, linkPreserved: true, checkedAt };
      }
      const { before, after, changed } = await this.meet.ensureOpen(m.meetUrl, token);
      const final = await readEvent();
      if (fingerprint(original) !== fingerprint(final)) throw new DomainError('CALENDAR_CHANGED_DURING_ACCESS_UPDATE', 503);
      return { status: changed ? 'updated' : 'already_open', spaceName: after.name, before: before.config, after: after.config, linkPreserved: true, checkedAt };
    } catch (error) {
      return { status: 'failed', code: error instanceof DomainError ? error.code : 'MEET_UNAVAILABLE', linkPreserved: true, checkedAt };
    }
  }
}
