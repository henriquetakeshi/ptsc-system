import { describe, expect, it, vi, afterEach } from 'vitest';
import { GoogleMeetAccess, MEET_ACCESS_MASK } from '@/lib/integrations/google-meet';
import { GoogleCalendarService } from '@/lib/integrations/calendar';
import { demoFixture } from '@/lib/demo/repository';
import { MeetMaintenance } from '@/lib/domain/meet-maintenance';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { visibleSnapshot } from '@/lib/domain/access';
import { encodeRecord, decodeRecord } from '@/lib/integrations/monday-record';
import type { Actor, CalendarService, Meeting, Repository } from '@/lib/domain/model';
const link = 'https://meet.google.com/abc-defg-hij';
const room = (accessType = 'TRUSTED') => ({ name: 'spaces/canonicalSpace', meetingUri: link, meetingCode: 'abc-defg-hij', config: { accessType, entryPointAccess: 'ALL', moderation: 'ON' } });
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const admin: Actor = { role: 'admin', email: 'admin@example.test', sessionId: 'admin' };
afterEach(() => vi.unstubAllGlobals());

describe('Google Meet admission settings', () => {
 it('uses only the two admission fields and verifies the unchanged canonical room after patching', async () => {
  const request = vi.fn().mockResolvedValueOnce(response(room())).mockResolvedValueOnce(response(room('OPEN'))).mockResolvedValueOnce(response(room('OPEN'))); vi.stubGlobal('fetch', request);
  const result = await new GoogleMeetAccess().ensureOpen(link, 'secret-test-token');
  expect(result.changed).toBe(true); expect(result.after.meetingUri).toBe(link);
  expect(request.mock.calls.map(c => c[1].method)).toEqual(['GET', 'PATCH', 'GET']);
  expect(new URL(request.mock.calls[1][0]).pathname).toBe('/v2/spaces/canonicalSpace');
  expect(new URL(request.mock.calls[1][0]).searchParams.get('updateMask')).toBe(MEET_ACCESS_MASK);
  expect(JSON.parse(request.mock.calls[1][1].body)).toEqual({ config: { accessType: 'OPEN', entryPointAccess: 'ALL' } });
  expect(result.after.config).toHaveProperty('moderation', 'ON');
 });
 it('does not patch an already open room', async () => {
  const request = vi.fn().mockResolvedValue(response(room('OPEN'))); vi.stubGlobal('fetch', request);
  expect((await new GoogleMeetAccess().ensureOpen(link, 't')).changed).toBe(false); expect(request).toHaveBeenCalledTimes(1);
 });
 it.each([
  [401, '', 'MEET_AUTH_REQUIRED'], [403, 'ACCESS_TOKEN_SCOPE_INSUFFICIENT', 'MEET_SCOPE_REQUIRED'], [403, 'SERVICE_DISABLED', 'MEET_API_DISABLED'], [403, 'PERMISSION_DENIED', 'MEET_PERMISSION_DENIED'], [404, '', 'MEET_NOT_FOUND'], [429, '', 'MEET_RATE_LIMITED'], [500, '', 'MEET_UNAVAILABLE']
 ])('classifies HTTP %s / %s without leaking response text', async (status, reason, code) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ error: { message: 'private provider body', details: [{ reason }] } }, Number(status))));
  await expect(new GoogleMeetAccess().inspect(link, 't')).rejects.toMatchObject({ code });
 });
 it('rejects a different link before a write', async () => {
  const request = vi.fn().mockResolvedValue(response({ ...room(), meetingUri: 'https://meet.google.com/xxx-yyyy-zzz' })); vi.stubGlobal('fetch', request);
  await expect(new GoogleMeetAccess().ensureOpen(link, 't')).rejects.toMatchObject({ code: 'MEET_IDENTITY_MISMATCH' }); expect(request).toHaveBeenCalledTimes(1);
 });
 it('does not accept a successful PATCH as verification', async () => {
  const request = vi.fn().mockResolvedValueOnce(response(room())).mockResolvedValueOnce(response(room('OPEN'))).mockResolvedValueOnce(response(room())); vi.stubGlobal('fetch', request);
  await expect(new GoogleMeetAccess().ensureOpen(link, 't')).rejects.toMatchObject({ code: 'MEET_ACCESS_UNCONFIRMED' });
 });
 it('recovers an uncertain PATCH by reading first, without creating or duplicating a room', async () => {
  let opened = false; const request = vi.fn(async (_url: string, init: RequestInit) => {
   if (init.method === 'PATCH') { opened = true; throw Error('response lost'); }
   return response(room(opened ? 'OPEN' : 'TRUSTED'));
  }); vi.stubGlobal('fetch', request); const meet = new GoogleMeetAccess();
  await expect(meet.ensureOpen(link, 't')).rejects.toMatchObject({ code: 'MEET_UNAVAILABLE' });
  expect((await meet.ensureOpen(link, 't')).changed).toBe(false);
  expect(request.mock.calls.filter(c => c[1].method === 'PATCH')).toHaveLength(1);
 });
 it.each(['http://meet.google.com/abc-defg-hij', link + '?authuser=1', 'https://evil.example/abc-defg-hij'])('rejects an unexpected URI: %s', async url => {
  const request = vi.fn(); vi.stubGlobal('fetch', request);
  await expect(new GoogleMeetAccess().inspect(url, 't')).rejects.toMatchObject({ code: 'MEET_LINK_INVALID' }); expect(request).not.toHaveBeenCalled();
 });
});

describe('Calendar and maintenance preserve business data', () => {
 function setup() {
  const snapshot = demoFixture(), m: Meeting = { ...snapshot.meetings[0], format: 'online', eventId: 'event1', meetUrl: link, history: [{ action: 'book', operationId: 'original-op', actor: 'family@example.test', at: new Date().toISOString(), fingerprint: 'f' }] };
  snapshot.meetings = [m];
  let opened = false;
  const event = { id: m.eventId, status: 'confirmed', hangoutLink: link, start: { dateTime: m.start }, end: { dateTime: m.end }, attendees: [{ email: m.contact.email }], visibility: 'private', extendedProperties: { private: { ptscId: m.id, ptscOperationId: 'original-op' } } };
  const request = vi.fn(async (url: string, init: RequestInit) => {
   if (url.includes('oauth2.googleapis.com')) return response({ access_token: 't' });
   if (url.includes('calendar/v3')) return response(event);
   if (url.includes('meet.googleapis.com')) { if (init.method === 'PATCH') opened = true; return response(room(opened ? 'OPEN' : 'TRUSTED')); }
   throw Error('Unexpected transport');
  }); vi.stubGlobal('fetch', request);
  const calendar = new GoogleCalendarService({ calendarId: 'school@example.test', clientId: 'c', clientSecret: 's', refreshToken: 'r' });
  return { snapshot, m, event, request, calendar };
 }
 it('dry-runs without writes, then corrects the same room and is idempotent', async () => {
  const { m, request, calendar } = setup();
  expect(await calendar.access(m, true)).toMatchObject({ status: 'would_update', linkPreserved: true });
  expect(request.mock.calls.every(c => c[1].method !== 'PATCH')).toBe(true);
  expect(await calendar.access(m, false)).toMatchObject({ status: 'updated', linkPreserved: true, after: { accessType: 'OPEN' } });
  expect(await calendar.access(m, false)).toMatchObject({ status: 'already_open', linkPreserved: true });
  expect(request.mock.calls.filter(c => c[1].method === 'PATCH')).toHaveLength(1);
  expect(request.mock.calls.filter(c => c[0].includes('calendar/v3')).every(c => !c[1].method || c[1].method === 'GET')).toBe(true);
 });
 it('future sync defers notifications with the original URL and event on Meet failure', async () => {
  const { m, snapshot, calendar, request } = setup();
  const original = request.getMockImplementation()!;
  request.mockImplementation(async (url, init) => url.includes('meet.googleapis.com') ? response({ error: { details: [{ reason: 'ACCESS_TOKEN_SCOPE_INSUFFICIENT' }] } }, 403) : original(url, init));
  const pending = await calendar.sync(m, snapshot.students[0], snapshot.teachers[0]);
  expect(pending).toMatchObject({ state: 'pending', eventId: m.eventId, meetUrl: link, meetAccess: { state: 'failed', code: 'MEET_SCOPE_REQUIRED' } });
  expect(request.mock.calls.filter(c => c[0].includes('calendar/v3')).every(c => c[1].method === 'GET')).toBe(true);
 });
 it.each(['cancelled', 'in_person'])('skips %s without provider calls', async kind => {
  const { m, request, calendar } = setup(); request.mockClear();
  expect((await calendar.access(kind === 'cancelled' ? { ...m, status: 'cancelled' } : { ...m, format: 'in_person' }, false)).status).toBe('skipped'); expect(request).not.toHaveBeenCalled();
 });
 it('refuses a foreign Calendar event before inspecting or patching a room', async () => {
  const { m, event, request, calendar } = setup(); event.extendedProperties.private.ptscId = 'unrelated';
  expect(await calendar.access(m, false)).toMatchObject({ status: 'failed', code: 'MEET_EVENT_IDENTITY_MISMATCH' });
  expect(request.mock.calls.filter(c => c[0].includes('meet.googleapis.com'))).toHaveLength(0);
 });
 it('persists the specific pending reason and hides an unconfirmed URL from families and teachers', () => {
  const { m, snapshot } = setup(); m.meetAccess = { state: 'failed', code: 'MEET_SCOPE_REQUIRED' }; snapshot.meetings = [m];
  const columns = Array.from({ length: 16 }, (_, i) => `record${i}`), encoded = encodeRecord(m, columns), decoded = decodeRecord(columns.map(id => encoded[id].text));
  expect(decoded.meetAccess).toEqual(m.meetAccess); expect(decoded.meetUrl).toBe(link);
  for (const actor of [{ role: 'guardian', email: m.ownerEmail, sessionId: 'g' }, { role: 'teacher', email: 't@example.test', teacherId: m.teacherId, sessionId: 't' }] as Actor[]) expect(visibleSnapshot(actor, snapshot).meetings[0].meetUrl).toBeUndefined();
  expect(visibleSnapshot(admin, snapshot).meetings[0].meetUrl).toBe(link);
 });
 it('uses the existing teacher/student locks and never saves a meeting or sends notifications', async () => {
  const { snapshot, calendar, m } = setup(), save = vi.fn();
  const repo: Repository = { snapshot: async () => structuredClone(snapshot), slots: async () => snapshot.slots, save };
  const locks = new MemoryLockProvider(), run = vi.spyOn(locks, 'run'), service = new MeetMaintenance(repo, locks, calendar);
  expect(await service.run(admin, { meetingId: m.id, expectedRevision: m.revision, dryRun: false, approvalReference: 'test-approval' })).toMatchObject({ status: 'updated', linkPreserved: true });
  expect(run.mock.calls[0][0]).toEqual([`student:${m.studentId}`, `teacher:${snapshot.students[0].teacherId}`]); expect(save).not.toHaveBeenCalled();
  await expect(service.run({ ...admin, role: 'guardian' }, {})).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(service.run(admin, { meetingId: m.id, expectedRevision: m.revision, dryRun: false })).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(service.run(admin, { meetingId: m.id, expectedRevision: m.revision + 1 })).rejects.toMatchObject({ code: 'STALE' });
 });
});
