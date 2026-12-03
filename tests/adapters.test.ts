import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { demoFixture } from '@/lib/demo/repository';
import { GoogleCalendarService } from '@/lib/integrations/calendar';
import { canonicalTeacherPhone, cell, MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { WhatsAppGateway } from '@/lib/integrations/messages';
import { RedisLockProvider } from '@/lib/integrations/locks';
import { MemoryStore, RedisRestStore, type TransientStore } from '@/lib/auth/store';
import { UncertainWriteError, type Meeting } from '@/lib/domain/model';
import { decodeRecord, encodeRecord, RECORD_CHUNK_SIZE } from '@/lib/integrations/monday-record';
import example from '../docs/monday-schema.example.json';
const response = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe('Monday contracts', () => {
  it('preserves canonical international and landline numbers without inventing a digit', () => {
    expect(canonicalTeacherPhone('+55 61 3456-7890')).toBe('+556134567890');
    expect(canonicalTeacherPhone('556134567890')).toBe('+556134567890');
    expect(canonicalTeacherPhone('+1 (202) 555-0123')).toBe('+12025550123');
    expect(canonicalTeacherPhone('61991234567')).toBe('+5561991234567');
    expect(() => canonicalTeacherPhone('unknown')).toThrow('MONDAY_SCHEMA');
  });
  it('reads current BoardRelationValue IDs even when legacy value is null', () => {
    expect(cell({ id: 's1', name: 'Student', column_values: [{ id: 'teacher', text: null, value: null, linked_item_ids: ['12345'] }] }, 'teacher')).toBe('12345');
  });
  it('splits official record below the 2,000-character limit and detects corrupt or missing chunks', () => {
    const m = demoFixture().meetings[0], ids = ['chunk1', 'chunk2', 'chunk3', 'chunk4'], encoded = encodeRecord(m, ids);
    expect(Object.values(encoded).every(c => c.text.length <= RECORD_CHUNK_SIZE)).toBe(true);
    expect(decodeRecord(ids.map(id => encoded[id].text))).toEqual(m);
    const unicode = { ...m, deliveries: [{ id: 'unicode', channel: 'email' as const, recipient: 'guardian' as const, language: 'pt' as const, to: m.contact.email, text: '😀'.repeat(1500), state: 'pending' as const }] };
    const parts = encodeRecord(unicode, ids);
    expect(decodeRecord(ids.map(id => parts[id].text))).toEqual(unicode);
    expect(Object.values(parts).every(c => !/[\uD800-\uDBFF]$/.test(c.text))).toBe(true);
    const large = { ...m, history: Array.from({ length: 200 }, (_, i) => ({ operationId: String(i), fingerprint: createHash('sha256').update(String(i)).digest('hex'), action: 'book' as const, actor: m.ownerEmail, at: m.start })) };
    expect(() => encodeRecord(large, ['only-one-column'])).toThrow('MONDAY_CAPACITY');
    expect(() => decodeRecord(['corrupt-json'])).toThrow('MONDAY_SCHEMA');
  });
  it('survives Monday trimming each Long Text cell and still reads intact legacy records', () => {
    const m = demoFixture().meetings[0], ids = Array.from({ length: 16 }, (_, i) => `chunk${i}`);
    const record = { ...m, deliveries: Array.from({ length: 30 }, (_, i) => ({ id: `delivery-${i}`, channel: 'email' as const, recipient: 'guardian' as const, language: 'pt' as const, to: m.ownerEmail, text: `${i} Olá família! 💜 ${'Data e horário da reunião '.repeat(100)}`, state: 'pending' as const })) };
    const values = encodeRecord(record, ids);
    expect(decodeRecord(ids.map(id => values[id].text.trim()))).toEqual(record);
    const data = JSON.stringify(m), checksum = createHash('sha256').update(data).digest('hex');
    expect(decodeRecord([JSON.stringify({ version: 1, checksum, data })])).toEqual(m);
    expect(() => decodeRecord([JSON.stringify({ version: 2, encoding: 'gzip-base64', checksum: 'invalid', data: gzipSync(data).toString('base64') })])).toThrow('MONDAY_SCHEMA');
    expect(() => decodeRecord([JSON.stringify({ version: 2, encoding: 'gzip-base64', checksum, data: gzipSync('x'.repeat(1024 * 1024 + 1)).toString('base64') })])).toThrow('MONDAY_SCHEMA');
  });
  it('paginates boards rather than silently dropping subsequent pages', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(response({ data: { boards: [{ items_page: { cursor: 'opaque-cursor', items: [{ id: '1' }] } }] } })).mockResolvedValueOnce(response({ data: { next_items_page: { cursor: null, items: [{ id: '2' }] } } }));
    vi.stubGlobal('fetch', fetcher); const client = new MondayClient('secret-not-logged', 'TEST_VERSION');
    expect(await client.items('test-board')).toEqual([{ id: '1' }, { id: '2' }]);
    expect(JSON.parse(fetcher.mock.calls[1][1].body).variables).toEqual({ cursor: 'opaque-cursor' });
  });
  it('mutation timeout is uncertain, read failures never return fixtures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline'))); const client = new MondayClient('secret', 'TEST_VERSION');
    await expect(client.query('query{}', {})).rejects.toMatchObject({ code: 'MONDAY_UNAVAILABLE' });
    await expect(client.query('mutation{}', {}, true)).rejects.toBeInstanceOf(UncertainWriteError);
  });
  it('writes TEACHER between STUDENT and PARENT from the official teacher identity', async () => {
    const config = mondayConfigSchema.parse(example), client = new MondayClient('secret', 'TEST_VERSION');
    const items = vi.spyOn(client, 'items').mockImplementation(async board => board === config.teachersBoard ? [{ id: 'demo-t1', name: 'Official Teacher Name', column_values: [] }] : board === config.studentBoards[0].id ? [{ id: 'demo-s1', name: 'Official Student Name', column_values: [] }] : []);
    const query = vi.spyOn(client, 'query').mockResolvedValue({ create_item: { id: 'monday-real-returned-id' } });
    const repo = new MondayApiRepository(client, config), m = demoFixture().meetings[0];
    const result = await repo.save(m, true); expect(result.id).toBe('monday-real-returned-id');
    const vars = query.mock.calls[0][1], values = JSON.parse(vars.values as string);
    expect(Object.keys(values).slice(0, 9)).toEqual(['student', 'teacher', 'parent', 'session', 'date', 'time', 'format', 'phone', 'email'].map(key => config.meeting[key]));
    expect(values[config.meeting.teacher]).toBe('Official Teacher Name'); expect(values[config.meeting.student]).toBe('Official Student Name'); expect(items).toHaveBeenCalled();
  });
  it('requires the corrected TEACHER mapping rather than silently omitting it', () => {
    const config = mondayConfigSchema.parse(example); delete config.meeting.teacher;
    expect(() => new MondayApiRepository(new MondayClient('secret', 'TEST_VERSION'), config)).toThrow('MONDAY_SCHEMA');
  });
  it('keeps the Hour column and writes the full Sao Paulo interval to the WhatsBoard Text column on create and reschedule', async () => {
    const config = mondayConfigSchema.parse({ ...example, meetingTypes: { time: 'hour', session: 'dropdown', format: 'dropdown' } });
    const client = new MondayClient('secret', 'TEST_VERSION');
    vi.spyOn(client, 'items').mockImplementation(async board => board === config.teachersBoard ? [{ id: 'demo-t1', name: 'Official Teacher', column_values: [] }] : board === config.studentBoards[0].id ? [{ id: 'demo-s1', name: 'Official Student', column_values: [] }] : []);
    const query = vi.spyOn(client, 'query').mockResolvedValue({ create_item: { id: 'official-id' }, change_multiple_column_values: { id: 'official-id' } });
    const repo = new MondayApiRepository(client, config), meeting = { ...demoFixture().meetings[0], start: '2026-12-01T12:30:00.000Z', end: '2026-12-01T12:45:00.000Z' };
    await repo.save(meeting, true);
    await repo.save({ ...meeting, id: 'official-id', start: '2026-12-02T18:50:00.000Z', end: '2026-12-02T19:05:00.000Z' }, false);
    const created = JSON.parse(query.mock.calls[0][1].values as string), moved = JSON.parse(query.mock.calls[1][1].values as string);
    expect(created[config.meeting.time]).toEqual({ hour: 9, minute: 30 });
    expect(created[config.meeting.timeText]).toBe('09:30 – 09:45');
    expect(moved[config.meeting.time]).toEqual({ hour: 15, minute: 50 });
    expect(moved[config.meeting.timeText]).toBe('15:50 – 16:05');
    expect(query.mock.calls[1][0]).toContain('change_multiple_column_values');
    expect(query.mock.calls).toHaveLength(2);
  });
  it('keeps old schemas compatible and rejects an auxiliary time mapping that would overwrite a business column', () => {
    const config = mondayConfigSchema.parse(example); delete config.meeting.timeText;
    expect(() => new MondayApiRepository(new MondayClient('secret', 'TEST_VERSION'), config)).not.toThrow();
    for (const target of [config.meeting.time, config.meeting.phone, config.meeting.meetUrl, config.recordColumns[0]]) {
      config.meeting.timeText = target;
      expect(() => new MondayApiRepository(new MondayClient('secret', 'TEST_VERSION'), config)).toThrow('MONDAY_SCHEMA');
    }
  });
  it('writes the confirmed online Meet to the same visible Link column on creation and update', async () => {
    const config = mondayConfigSchema.parse(example), client = new MondayClient('secret', 'TEST_VERSION');
    vi.spyOn(client, 'items').mockImplementation(async board => board === config.teachersBoard ? [{ id: 'demo-t1', name: 'Official Teacher', column_values: [] }] : board === config.studentBoards[0].id ? [{ id: 'demo-s1', name: 'Official Student', column_values: [] }] : []);
    const query = vi.spyOn(client, 'query').mockResolvedValue({ create_item: { id: 'official-id' }, change_multiple_column_values: { id: 'official-id' } }), repo = new MondayApiRepository(client, config);
    const meeting: Meeting = { ...demoFixture().meetings[0], format: 'online', calendarState: 'sent', meetUrl: 'https://meet.google.com/abc-defg-hij' };
    const saved = await repo.save(meeting, true); await repo.save(saved, false);
    for (const [, args] of query.mock.calls) {
      const values = JSON.parse(args.values as string);
      expect(values[config.meeting.meetUrl]).toEqual({ url: meeting.meetUrl, text: 'Google Meet' });
      expect(decodeRecord(config.recordColumns.map(id => values[id].text)).meetUrl).toBe(meeting.meetUrl);
    }
    expect(query.mock.calls[1][1].item).toBe('official-id');
  });
  it.each<{ label: string; patch: Partial<Meeting> }>([
    { label: 'pending Calendar', patch: { calendarState: 'pending' } },
    { label: 'failed Calendar', patch: { calendarState: 'failed' } },
    { label: 'uncertain Calendar', patch: { calendarState: 'uncertain' } },
    { label: 'demo Calendar', patch: { calendarState: 'demo' } },
    { label: 'unneeded Calendar', patch: { calendarState: 'not_needed' } },
    { label: 'cancelled meeting', patch: { status: 'cancelled' } },
    { label: 'requested meeting', patch: { status: 'requested' } },
    { label: 'rejected meeting', patch: { status: 'rejected' } },
    { label: 'in-person meeting', patch: { format: 'in_person' } },
    { label: 'absent Meet URL', patch: { meetUrl: undefined } }
  ])('clears a stale visible link for $label', async ({ patch }) => {
    const config = mondayConfigSchema.parse(example), client = new MondayClient('secret', 'TEST_VERSION');
    vi.spyOn(client, 'items').mockImplementation(async board => board === config.teachersBoard ? [{ id: 'demo-t1', name: 'Official Teacher', column_values: [] }] : board === config.studentBoards[0].id ? [{ id: 'demo-s1', name: 'Official Student', column_values: [] }] : []);
    const query = vi.spyOn(client, 'query').mockResolvedValue({ change_multiple_column_values: { id: demoFixture().meetings[0].id } }), repo = new MondayApiRepository(client, config);
    await repo.save({ ...demoFixture().meetings[0], format: 'online', calendarState: 'sent', meetUrl: 'https://meet.google.com/abc-defg-hij', ...patch }, false);
    expect(JSON.parse(query.mock.calls[0][1].values as string)[config.meeting.meetUrl]).toBeNull();
  });
  it('requires a Link column mapping and rejects a non-Meet URL before any board write', async () => {
    const config = mondayConfigSchema.parse(example), client = new MondayClient('secret', 'TEST_VERSION');
    const query = vi.spyOn(client, 'query').mockResolvedValue({}), items = vi.spyOn(client, 'items').mockResolvedValue([]), repo = new MondayApiRepository(client, config);
    await expect(repo.save({ ...demoFixture().meetings[0], format: 'online', calendarState: 'sent', meetUrl: 'https://example.test/not-meet' }, false)).rejects.toMatchObject({ code: 'MONDAY_SCHEMA' });
    expect(query).not.toHaveBeenCalled(); expect(items).not.toHaveBeenCalled();
    delete config.meeting.meetUrl;
    expect(() => new MondayApiRepository(client, config)).toThrow('MONDAY_SCHEMA');
  });
  it('reads mirror email values and projects only selected fields across group pagination', async () => {
    expect(cell({ id: 's', name: 'Student', column_values: [{ id: 'guardian', text: null, value: null, display_value: 'family@example.test' }] }, 'guardian')).toBe('family@example.test');
    const fetcher = vi.fn().mockResolvedValueOnce(response({ data: { boards: [{ groups: [{ items_page: { cursor: 'next-group-page', items: [{ id: 'current-1' }] } }] }] } })).mockResolvedValueOnce(response({ data: { next_items_page: { cursor: null, items: [{ id: 'current-2' }] } } }));
    vi.stubGlobal('fetch', fetcher);
    expect(await new MondayClient('secret', 'TEST_VERSION').items('employees', ['email', 'email', 'name'], 'current')).toEqual([{ id: 'current-1' }, { id: 'current-2' }]);
    for (const [, init] of fetcher.mock.calls) {
      const payload = JSON.parse(init.body);
      expect(payload.variables.columns).toEqual(['email']); expect(init.cache).toBe('no-store');
      expect(payload.query).toContain('column_values(ids:$columns)');
      expect(payload.query).not.toContain('salary');
    }
    expect(JSON.parse(fetcher.mock.calls[0][1].body).variables.groups).toEqual(['current']);
    expect(JSON.parse(fetcher.mock.calls[1][1].body).variables).toEqual({ cursor: 'next-group-page', columns: ['email'] });
  });
  it('encodes the real item-name, hour and dropdown columns without creating new labels', async () => {
    const config = mondayConfigSchema.parse({ ...example, meeting: { ...example.meeting, student: 'name' }, meetingTypes: { time: 'hour', session: 'dropdown', format: 'dropdown' } });
    const client = new MondayClient('secret', 'TEST_VERSION');
    vi.spyOn(client, 'items').mockImplementation(async board => board === config.teachersBoard ? [{ id: 'demo-t1', name: 'Official Teacher', column_values: [] }] : board === config.studentBoards[0].id ? [{ id: 'demo-s1', name: 'Official Student', column_values: [] }] : []);
    const query = vi.spyOn(client, 'query').mockResolvedValue({ create_item: { id: 'official-id' } });
    const repo = new MondayApiRepository(client, config);
    await repo.save(demoFixture().meetings[0], true);
    const payload = query.mock.calls[0][1], values = JSON.parse(payload.values as string);
    expect(payload.name).toBe('Official Student'); expect(values).not.toHaveProperty('name');
    expect(values[config.meeting.session]).toEqual({ labels: ['MWM'] });
    expect(values[config.meeting.format]).toEqual({ labels: ['IN PERSON'] });
    expect(values[config.meeting.time]).toEqual({ hour: 11, minute: 30 });
    expect(query.mock.calls[0][0]).not.toContain('create_labels_if_missing');
  });
  it('uses explicit teacher bindings and email column overrides per student board', async () => {
    const config = mondayConfigSchema.parse(example), client = new MondayClient('secret', 'TEST_VERSION');
    config.studentBoards = [{ id: 'school-a', campus: 'Park Way', session: 'MWM', student: { teacherId: 'status_a', guardianEmails: 'email_a' }, teacherBindings: { 'Approved alias': 'canonical-teacher' } }, { id: 'school-b', campus: 'IATE', session: 'TTHA', student: { teacherId: 'status_b', guardianEmails: 'mirror_b' }, teacherBindings: { 'Other approved alias': 'canonical-teacher' } }];
    const values = (data: Record<string, string>) => Object.entries(data).map(([id, text]) => ({ id, text, value: null }));
    const items = vi.spyOn(client, 'items').mockImplementation(async board => board === 'school-a' ? [{ id: 'a', name: 'Student A', column_values: values({ status_a: 'Approved alias', email_a: 'Family@Example.test' }) }] : board === 'school-b' ? [{ id: 'b', name: 'Student B', column_values: [{ id: 'status_b', text: 'Other approved alias', value: null }, { id: 'mirror_b', text: null, value: null, display_value: 'family2@example.test' }] }] : board === config.teachersBoard ? [{ id: 'canonical-teacher', name: 'Official Teacher', column_values: values({ [config.teacher.email]: 'teacher@example.test', [config.teacher.phone]: '', [config.teacher.whatsappConsent]: '' }) }] : []);
    const repo = new MondayApiRepository(client, config), snapshot = await repo.snapshot();
    expect(snapshot.students.map(s => [s.id, s.teacherId, s.guardianEmails])).toEqual([['a', 'canonical-teacher', ['family@example.test']], ['b', 'canonical-teacher', ['family2@example.test']]]);
    expect(items).toHaveBeenCalledWith('school-b', ['status_b', 'mirror_b']);
    config.studentBoards[0].teacherBindings = {};
    await expect(repo.snapshot()).rejects.toMatchObject({ code: 'MONDAY_TEACHER_MAPPING' });
    config.studentBoards[0].teacherBindings = { 'Approved alias': '__proto__' };
    await expect(repo.snapshot()).rejects.toMatchObject({ code: 'MONDAY_SCHEMA' });
    config.studentBoards[0].teacherBindings = {}; config.unassignedTeacherPolicy = 'no_slots';
    const unassigned = await repo.snapshot();
    expect(unassigned.students[0].teacherId).toBe('');
    expect(unassigned.slots.some(slot => slot.teacherId === unassigned.students[0].teacherId)).toBe(false);
  });
  it('keeps a malformed guardian list unlinked and supports an explicitly approved owner outside HR', async () => {
    const config = mondayConfigSchema.parse(example), client = new MondayClient('secret', 'TEST_VERSION');
    config.invalidGuardianEmailPolicy = 'unlinked';
    config.additionalTeachers = [{ id: 'external:owner', name: 'Owner Teacher', email: 'owner@example.test', phone: '', whatsappConsent: false }];
    config.studentBoards = [{ id: 'student-board', campus: 'Park Way', session: 'MWM' }];
    vi.spyOn(client, 'items').mockImplementation(async board => board === 'student-board' ? [{ id: 'student', name: 'Student', column_values: [{ id: config.student.teacherId, text: 'external:owner', value: null }, { id: config.student.guardianEmails, text: 'family@example.test; malformed', value: null }] }] : []);
    const repo = new MondayApiRepository(client, config), snapshot = await repo.snapshot();
    expect(snapshot.students[0]).toMatchObject({ teacherId: 'external:owner', guardianEmails: [] });
    expect(snapshot.teachers).toEqual(config.additionalTeachers);
    expect(snapshot.slots).toEqual([]);
    config.invalidGuardianEmailPolicy = 'error';
    await expect(repo.snapshot()).rejects.toMatchObject({ code: 'MONDAY_GUARDIAN_EMAIL' });
  });
});

describe('Google Calendar/Meet contract', () => {
  it('invites both teachers initially and patches the same event when participants split or rejoin', async () => {
    const s = demoFixture(), teacher = s.teachers[0], other = s.teachers[1];
    const m: Meeting = { ...s.meetings[0], format: 'online', teachingRule: { key: 'wc-test', date: '2026-12-04', primaryTeacherId: teacher.id, secondaryTeacherId: other.id }, participantTeacherIds: [teacher.id, other.id] };
    let event: Record<string, unknown> | null = null;
    const fetcher = vi.fn(async (url: string, init: RequestInit) => {
      if (url.includes('oauth2.googleapis.com')) return response({ access_token: 'test-token' });
      if (url.startsWith('https://meet.googleapis.com/')) return response({ name: 'spaces/testSpace', meetingUri: 'https://meet.google.com/abc-defg-hij', config: { accessType: 'OPEN', entryPointAccess: 'ALL' } });
      if (init.method === 'GET') return event ? response(event) : response({}, 404);
      if (init.method === 'POST' || init.method === 'PATCH') { event = { ...event, ...JSON.parse(init.body as string), hangoutLink: 'https://meet.google.com/abc-defg-hij' }; return response(event); }
      throw new Error('Unexpected request');
    });
    vi.stubGlobal('fetch', fetcher);
    const calendar = new GoogleCalendarService({ calendarId: 'school@example.test', clientId: 'test-id', clientSecret: 'test-secret', refreshToken: 'test-refresh' });
    const initial = await calendar.sync(m, s.students[0], teacher, [other]);
    const created = JSON.parse(fetcher.mock.calls.find(([, init]) => init.method === 'POST' && typeof init.body === 'string')![1].body as string);
    expect(created.attendees.map((a: { email: string }) => a.email)).toEqual([m.contact.email, teacher.email, other.email]);
    await calendar.sync({ ...m, eventId: initial.eventId, participantTeacherIds: [teacher.id] }, s.students[0], teacher);
    await calendar.sync({ ...m, eventId: initial.eventId }, s.students[0], teacher, [other]);
    const patches = fetcher.mock.calls.filter(([, init]) => init.method === 'PATCH');
    expect(patches).toHaveLength(2);
    expect(JSON.parse(patches[0][1].body as string).attendees).toEqual([{ email: m.contact.email }, { email: teacher.email }]);
    expect(JSON.parse(patches[1][1].body as string).attendees).toHaveLength(3);
    expect(fetcher.mock.calls.filter(([, init]) => init.method === 'POST' && typeof init.body === 'string')).toHaveLength(1);
  });
  it.each(['Park Way', 'IATE'] as const)('creates one event for %s, reuses it on retry, patches on reschedule and deletes for in person', async campus => {
    const s = demoFixture(), student = { ...s.students[0], campus }, teacher = s.teachers[0];
    const m = { ...s.meetings[0], format: 'online' as const, history: [{ action: 'book' as const, operationId: 'op-1', fingerprint: 'test', actor: 'familia@example.test', at: '2026-11-13T12:00:00Z' }] };
    let event: Record<string, unknown> | null = null;
    const fetcher = vi.fn(async (url: string, init: RequestInit) => {
      if (url.includes('oauth2.googleapis.com')) return response({ access_token: 'access-token' });
      if (url.startsWith('https://meet.googleapis.com/')) return response({ name: 'spaces/testSpace', meetingUri: 'https://meet.google.com/abc-defg-hij', config: { accessType: 'OPEN', entryPointAccess: 'ALL' } });
      if (init.method === 'GET') return event ? response(event) : response({}, 404);
      if (init.method === 'POST' || init.method === 'PATCH') { event = { ...event, ...JSON.parse(init.body as string), hangoutLink: 'https://meet.google.com/abc-defg-hij' }; return response(event); }
      if (init.method === 'DELETE') { event = null; return new Response(null, { status: 204 }); }
      throw new Error('Unexpected request');
    });
    vi.stubGlobal('fetch', fetcher); const service = new GoogleCalendarService({ calendarId: 'school@example.test', clientId: 'id', clientSecret: 'secret', refreshToken: 'refresh' });
    const created = await service.sync(m, student, teacher); expect(created.state).toBe('sent'); expect(created.meetUrl).toBe('https://meet.google.com/abc-defg-hij');
    const payload = JSON.parse(fetcher.mock.calls.find(([, init]) => init.method === 'POST' && typeof init.body === 'string')![1].body as string);
    expect(payload.description).toContain(campus);
    const retried = await service.sync({ ...m, eventId: created.eventId }, student, teacher); expect(retried.eventId).toBe(created.eventId);
    expect(fetcher.mock.calls.filter(([, init]) => init.method === 'POST' && typeof init.body === 'string')).toHaveLength(1);
    const moved = { ...m, eventId: created.eventId, start: '2026-11-20T13:30:00-03:00', end: '2026-11-20T14:00:00-03:00', history: [...m.history, { ...m.history[0], action: 'reschedule' as const, operationId: 'op-2' }] };
    await service.sync(moved, student, teacher); expect(fetcher.mock.calls.some(([, init]) => init.method === 'PATCH')).toBe(true);
    await service.sync({ ...moved, format: 'in_person' }, student, teacher); expect(fetcher.mock.calls.some(([, init]) => init.method === 'DELETE')).toBe(true);
  });
  it('asynchronous conference remains pending with event ID and no fabricated Meet', async () => {
    const s = demoFixture(), m = { ...s.meetings[0], format: 'online' as const, history: [] };
    const fetcher = vi.fn().mockResolvedValueOnce(response({ access_token: 'a' })).mockResolvedValueOnce(response({}, 404)).mockResolvedValueOnce(response({ id: 'real-event', extendedProperties: { private: { ptscId: m.id, ptscOperationId: 'legacy' } } }));
    vi.stubGlobal('fetch', fetcher); const service = new GoogleCalendarService({ calendarId: 'c', clientId: 'i', clientSecret: 's', refreshToken: 'r' });
    expect(await service.sync(m, s.students[0], s.teachers[0])).toEqual({ eventId: 'real-event', state: 'pending' });
  });
  it('does not manufacture a URL on OAuth failure', async () => {
    const s = demoFixture(); vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({}, 401)));
    await expect(new GoogleCalendarService({ calendarId: 'c', clientId: 'i', clientSecret: 's', refreshToken: 'r' }).sync({ ...s.meetings[0], format: 'online' }, s.students[0], s.teachers[0])).rejects.toMatchObject({ code: 'CALENDAR_UNAVAILABLE' });
  });
});

describe('Message and Redis contracts', () => {
  it('requires actual provider acceptance and uses idempotency and fixed recipient language', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(response({ accepted: true, providerMessageId: 'receipt1' })).mockResolvedValueOnce(response({ accepted: true }));
    vi.stubGlobal('fetch', fetcher);
    const whatsapp = new WhatsAppGateway('https://gateway.example.test/wa', 'secret', 'sender', 'approved_pt', 'approved_en');
    const d = { id: 'op:guardian:email', channel: 'email' as const, recipient: 'guardian' as const, language: 'pt' as const, to: 'familia@example.test', text: 'Agendamento', state: 'pending' as const };
    expect(await whatsapp.send({ ...d, language: 'en', to: '+5561991234567' })).toEqual({ state: 'sent', providerMessageId: 'receipt1' }); expect(JSON.parse(fetcher.mock.calls[0][1].body).template).toBe('approved_en');
    expect(fetcher.mock.calls[0][1].headers['Idempotency-Key']).toBe(d.id);
    await expect(whatsapp.send(d)).rejects.toMatchObject({ code: 'WHATSAPP_UNAVAILABLE' });
  });
  it('atomic Redis lock release checks owner and retains quarantine on uncertain write', async () => {
    const store: TransientStore = new MemoryStore(), evaluate = vi.spyOn(store, 'eval').mockResolvedValue(1), locks = new RedisLockProvider(store);
    await locks.run(['student:1', 'teacher:2'], async () => 'ok'); expect(evaluate).toHaveBeenCalledTimes(2); expect(evaluate.mock.calls[1][0]).toContain("redis.call('GET',k)==ARGV[1]");
    evaluate.mockClear(); await expect(locks.run(['student:1'], async () => { throw new UncertainWriteError(); })).rejects.toBeInstanceOf(UncertainWriteError); expect(evaluate).toHaveBeenCalledTimes(1);
    evaluate.mockResolvedValueOnce(0); await expect(locks.run(['teacher:busy'], async () => 'never')).rejects.toMatchObject({ code: 'BUSY' });
  });
  it('Redis OTP consume uses a single atomic script', async () => {
    const fetcher = vi.fn().mockResolvedValue(response({ result: null })); vi.stubGlobal('fetch', fetcher);
    const store = new RedisRestStore('https://redis.example.test', 'secret'); expect(await store.claimOtp('challenge', 'digest', 100)).toBeNull();
    const command = JSON.parse(fetcher.mock.calls[0][1].body); expect(command[0]).toBe('EVAL'); expect(command[1]).toContain("redis.call('DEL',KEYS[1])"); expect(command[1]).toContain('r.attempts>=3');
  });
  it('Redis send quota reserves cooldown and rolling-hour capacity in one atomic call', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(response({ result: [1, 300] })).mockResolvedValueOnce(response({ result: [0, 3000] }));
    vi.stubGlobal('fetch', fetcher);
    const store = new RedisRestStore('https://redis.example.test', 'secret');
    expect(await store.reserveOtpSend('opaque-email-key', 1000000)).toEqual({ allowed: true, retryAfter: 300 });
    expect(await store.reserveOtpSend('opaque-email-key', 1600000)).toEqual({ allowed: false, retryAfter: 3000 });
    const command = JSON.parse(fetcher.mock.calls[0][1].body);
    expect(command[0]).toBe('EVAL');
    expect(command.slice(2)).toEqual([1, 'opaque-email-key', '1000000', '3600000', '300000', '3']);
  });
});
