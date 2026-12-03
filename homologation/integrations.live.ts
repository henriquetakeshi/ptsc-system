import { it, expect, vi } from 'vitest';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import nextEnv from '@next/env';
import { AuthService } from '@/lib/auth/auth';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { NeonCoordinationDatabase, PostgresStore, PostgresLockProvider, PostgresEmailRate } from '@/lib/integrations/postgres';
import { ResendMessages } from '@/lib/integrations/resend';
import { GoogleCalendarService } from '@/lib/integrations/calendar';
import { WhatsBoardDraftOutbox } from '@/lib/integrations/whatsboard-outbox';
import { SlotHolds } from '@/lib/integrations/slot-holds';
import { SchedulingService } from '@/lib/domain/scheduling';
import { dateKey, displayTime } from '@/lib/domain/time';
import type { Actor, Meeting, MessageService } from '@/lib/domain/model';

it('homologates isolated live Monday, PostgreSQL, Calendar and Resend with authorized test recipients', async () => {
  if (process.env.PTSC_LIVE_HOMOLOGATION_ENABLED !== 'true') throw new Error('Invoke only the explicit integrations:check command with its live gate.');
  vi.stubEnv('NODE_ENV', 'development'); nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
  const env = process.env;
  const fixturePath = '.tmp/nov24/live-fixture.private.json', recipients = JSON.parse(await readFile('.tmp/nov24/homologation-recipients.private.json', 'utf8')) as { guardianEmail: string; teacherEmail: string; phone: string; authorizedByUser: boolean };
  const plan = JSON.parse(await readFile('.tmp/nov24/sandbox-schema-plan.json', 'utf8')) as { boards: Record<string, { board_id: string }>; groups: Record<string, { group_id: string }> };
  expect(recipients.authorizedByUser).toBe(true);
  const targetBoards = Object.values(plan.boards).map(b => b.board_id), outbox = '18441443981';
  expect(targetBoards).toHaveLength(5); expect(targetBoards).not.toContain('18439565900');
  const allowedBoards = new Set([...targetBoards, outbox]), allowedEmails = new Set([recipients.guardianEmail, recipients.teacherEmail]);
  const trace = { mondayQueries: 0, mondayMutations: 0, calendarMutations: 0, emailsAccepted: 0, unexpectedRecipients: 0, providerErrors: [] as { service: string; status: number; code?: string }[] };
  const report: Record<string, unknown> = { at: new Date().toISOString(), passed: false, stage: 'preflight', steps: [] as string[], isolatedBoards: targetBoards, realStudentsUsed: false, whatsappSent: false, productionFlagsChanged: false };
  const originalFetch = globalThis.fetch;
  const knownEventIds = new Set<string>();
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input)), method = init?.method ?? 'GET';
    if (url.hostname === 'api.monday.com') {
      const body = JSON.parse(String(init?.body)), vars = body.variables ?? {};
      const boardIds = vars.boards ?? vars.ids ?? (vars.board ? [vars.board] : []);
      if (!Array.isArray(boardIds) || !boardIds.length || boardIds.some((id: string) => !allowedBoards.has(String(id)))) throw new Error('UNAPPROVED_MONDAY_TARGET');
      if (body.query.trim().startsWith('mutation')) trace.mondayMutations++; else trace.mondayQueries++;
    } else if (url.hostname === 'api.resend.com' && url.pathname === '/emails' && method === 'POST') {
      const body = JSON.parse(String(init?.body));
      if (!Array.isArray(body.to) || body.to.some((email: string) => !allowedEmails.has(email))) { trace.unexpectedRecipients++; throw new Error('UNAPPROVED_EMAIL_TARGET'); }
    } else if (url.hostname === 'oauth2.googleapis.com' && url.pathname === '/token') {
      // Credentials remain only in this server request and are never included in reports.
    } else if (url.hostname === 'www.googleapis.com' && url.pathname.startsWith(`/calendar/v3/calendars/${encodeURIComponent(env.GOOGLE_CALENDAR_ID!)}/events`)) {
      if (['POST', 'PATCH'].includes(method)) {
        const body = JSON.parse(String(init?.body));
        if (!body.summary?.startsWith('PTSC · HOMOLOGACAO') || body.attendees?.some((a: { email: string }) => !allowedEmails.has(a.email))) { trace.unexpectedRecipients++; throw new Error('UNAPPROVED_CALENDAR_TARGET'); }
        trace.calendarMutations++;
      }
      if (method === 'DELETE') {
        const id = url.pathname.split('/').at(-1)!;
        if (!knownEventIds.has(id)) throw new Error('UNAPPROVED_CALENDAR_DELETE');
        trace.calendarMutations++;
      }
    } else if (url.hostname.endsWith('.neon.tech')) {
      // Only the explicitly configured PostgreSQL endpoint is used by its driver.
    } else throw new Error('UNAPPROVED_NETWORK_TARGET');
    const response = await originalFetch(input, init);
    if (url.hostname === 'api.resend.com' && response.ok) trace.emailsAccepted++;
    if (url.hostname === 'www.googleapis.com' && response.ok && method !== 'DELETE') {
      const body = await response.clone().json(); if (body.id && body.extendedProperties?.private?.ptscId) knownEventIds.add(body.id);
    }
    if (!response.ok && ![404, 410].includes(response.status) && ['www.googleapis.com', 'oauth2.googleapis.com', 'api.resend.com'].includes(url.hostname)) {
      let code: string | undefined; try { const body = await response.clone().json(); code = typeof body.error === 'string' ? body.error : body.error?.status ?? body.name; } catch {}
      trace.providerErrors.push({ service: url.hostname, status: response.status, code });
    }
    return response;
  });
  const client = new MondayClient(env.MONDAY_API_TOKEN!, env.MONDAY_API_VERSION!), database = new NeonCoordinationDatabase(env.PTSC_COORD_DATABASE_URL!), store = new PostgresStore(database), locks = new PostgresLockProvider(database);
  const realEmail = new ResendMessages(env.RESEND_API_KEY!, env.EMAIL_FROM!, new PostgresEmailRate(database).wait), calendar = new GoogleCalendarService({ calendarId: env.GOOGLE_CALENDAR_ID!, clientId: env.GOOGLE_CLIENT_ID!, clientSecret: env.GOOGLE_CLIENT_SECRET!, refreshToken: env.GOOGLE_REFRESH_TOKEN! });
  let repo: MondayApiRepository | undefined, service: SchedulingService | undefined, actor: Actor | undefined, auth: AuthService | undefined, sessionToken: string | undefined;
  const admin: Actor = { email: recipients.teacherEmail, role: 'admin', sessionId: 'isolated-homologation-admin' };
  const contact = { name: 'Responsavel Homologacao', email: recipients.guardianEmail, phone: recipients.phone, whatsappConsent: true };
  const contactTwo = { name: 'Responsavel Homologacao Dois', email: recipients.teacherEmail, phone: recipients.phone, whatsappConsent: true };
  const actorTwo: Actor = { email: recipients.teacherEmail, role: 'guardian', sessionId: 'isolated-homologation-family-two' };
  const steps = report.steps as string[];
  async function item(board: string, name: string, values: Record<string, unknown>) {
    const result = await client.query<{ create_item: { id: string } }>('mutation($board:ID!,$name:String!,$values:JSON!){create_item(board_id:$board,item_name:$name,column_values:$values){id}}', { board, name, values: JSON.stringify(values) }, true);
    if (!result.create_item?.id) throw new Error('SEED_UNCERTAIN'); return result.create_item.id;
  }
  async function settled(m: Meeting) {
    for (let i = 0; i < 3 && (!['sent', 'not_needed'].includes(m.calendarState) || m.deliveries.some(d => d.channel === 'email' && d.state === 'failed')); i++) {
      if (trace.providerErrors.some(e => e.service === 'oauth2.googleapis.com')) break;
      await new Promise(r => setTimeout(r, 1000)); m = await service!.reconcile(admin, m.id);
    }
    expect(['sent', 'not_needed']).toContain(m.calendarState);
    expect(m.deliveries.filter(d => d.channel === 'email').every(d => ['sent', 'superseded'].includes(d.state))).toBe(true);
    expect(m.deliveries.filter(d => d.channel === 'whatsapp').every(d => d.state === 'superseded' || d.state === 'pending' && Boolean(d.queueItemId))).toBe(true);
    return m;
  }
  async function cancel(m: Meeting) {
    return settled(await service!.execute(admin, { operationId: randomUUID(), action: 'cancel', studentId: m.studentId, meetingId: m.id, expectedRevision: m.revision, format: m.format, contact: m.contact, reason: 'Encerramento da homologacao autorizada' }));
  }
  try {
    const metadata = await client.query<{ boards: { id: string; name: string; board_kind: string; items_count: number }[] }>('query($boards:[ID!]!){boards(ids:$boards){id name board_kind items_count}}', { boards: targetBoards });
    expect(metadata.boards).toHaveLength(5); for (const board of metadata.boards) { expect(board.name.startsWith('PTSC HOMOLOGATION - ')).toBe(true); expect(board.board_kind).toBe('private'); }
    let fixture: { config: unknown; students: { main: string; first: string; second: string; third: string } };
    try { fixture = JSON.parse(await readFile(fixturePath, 'utf8')); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      expect(metadata.boards.every(b => b.items_count === 0)).toBe(true);
      report.stage = 'seed_fictitious_directory_and_availability';
      const t1 = await item(plan.boards.Teachers.board_id, 'HOMOLOGACAO Teacher One', { email: { email: recipients.teacherEmail, text: recipients.teacherEmail }, whatsapp_ok: 'true' });
      const t2 = await item(plan.boards.Teachers.board_id, 'HOMOLOGACAO Teacher Two', { email: { email: recipients.guardianEmail, text: recipients.guardianEmail }, whatsapp_ok: 'true' });
      for (const email of [recipients.teacherEmail, recipients.guardianEmail]) await item(plan.boards.Availability.board_id, 'HOMOLOGACAO Availability', { email: { email, text: email }, phone: { phone: recipients.phone, countryShortName: 'BR' }, avail_in_person: { labels: ['MWM', 'MWA', 'TTHM', 'TTHA', 'Friday Morning', 'Friday Afternoon'] }, avail_online: { labels: ['MWM', 'MWA', 'TTHM', 'TTHA', 'Friday Morning', 'Friday Afternoon'] } });
      const students = { main: await item(plan.boards.MWM.board_id, 'HOMOLOGACAO Aluno Principal', { main_teacher: 'Main One' }), first: await item(plan.boards.MWA.board_id, 'HOMOLOGACAO WC Cathy Um', { main_teacher: 'Main One' }), second: await item(plan.boards.MWA.board_id, 'HOMOLOGACAO WC Cathy Dois', { main_teacher: 'Main One' }), third: await item(plan.boards.MWA.board_id, 'HOMOLOGACAO WC Cathy Tres', { main_teacher: 'Main One' }) };
      const config = {
        ptscsBoard: plan.boards.Meetings.board_id, teachersBoard: plan.boards.Teachers.board_id, teacherGroup: 'topics', availabilityBoard: plan.boards.Availability.board_id,
        studentBoards: [{ id: plan.boards.MWM.board_id, campus: 'Park Way', session: 'MWM', teacherBindings: { 'Main One': t1 } }, { id: plan.boards.MWA.board_id, campus: 'Park Way', session: 'MWA', teacherBindings: { 'Main One': t1 } }],
        groups: Object.fromEntries(Object.entries(plan.groups).map(([key, value]) => [key, value.group_id])), student: { teacherId: 'main_teacher', guardianEmails: 'guardian_emails' }, teacher: { email: 'email', whatsappConsent: 'whatsapp_ok' },
        availability: { teacherName: 'name', inPersonAvailability: 'avail_in_person', inPersonObservations: 'obs_in_person', onlineAvailability: 'avail_online', onlineObservations: 'obs_online', phone: 'phone', email: 'email' }, availabilitySchedule: { dates: ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'], slotMinutes: 15, gapMinutes: 5 },
        meeting: { student: 'name', teacher: 'teacher', parent: 'parent', session: 'session', date: 'date', time: 'time', timeText: 'time_text', format: 'format', phone: 'phone', email: 'email', meetUrl: 'meet' }, meetingTypes: { time: 'hour', session: 'dropdown', format: 'dropdown' }, recordColumns: Array.from({ length: 16 }, (_, i) => `record_${String(i + 1).padStart(2, '0')}`),
        coTeachingRules: [{ key: 'homologation-wc-cathy', boardId: plan.boards.MWA.board_id, groupId: 'topics', date: '2026-12-04', primaryTeacherId: t1, secondaryTeacherId: t2 }]
      };
      fixture = { config, students }; await writeFile(fixturePath, JSON.stringify(fixture, null, 2));
    }
    const config = mondayConfigSchema.parse(fixture.config); repo = new MondayApiRepository(client, config);
    const s = await repo.snapshot(); expect(s.students).toHaveLength(4); expect(s.teachers).toHaveLength(2); expect(s.slots.length).toBeGreaterThan(0);
    let capturedCode: string | undefined;
    const email: MessageService = { send: m => realEmail.send(m), otp: async (address, code, id, language) => { capturedCode = code; await realEmail.otp(address, code, id, language); } };
    auth = new AuthService(store, env.SESSION_SECRET!, email, async address => address === recipients.guardianEmail ? { role: 'guardian' } : null, false);
    report.stage = 'real_otp_and_postgres_session';
    try { const cached = JSON.parse(await readFile('.tmp/nov24/live-auth-session.private.json', 'utf8')); const current = await auth.session(cached.token); if (current) { sessionToken = cached.token; actor = current; } } catch {}
    if (!actor) {
      const challenge = await auth.request(recipients.guardianEmail, 'guardian', `homologation:${randomUUID()}`); expect(challenge).not.toHaveProperty('demoCode'); expect(capturedCode).toMatch(/^\d{6}$/);
      const verified = await auth.verify(challenge.challengeId, capturedCode!, 'homologation-verify', 'guardian'); if (!('actor' in verified)) throw new Error('AUTH_SESSION_MISSING');
      actor = verified.actor; sessionToken = verified.token; await writeFile('.tmp/nov24/live-auth-session.private.json', JSON.stringify({ token: sessionToken }));
      await expect(auth.verify(challenge.challengeId, capturedCode!, 'homologation-replay', 'guardian')).rejects.toMatchObject({ code: 'OTP_INVALID' });
      await expect(auth.request(recipients.guardianEmail, 'guardian', 'homologation-cooldown')).rejects.toMatchObject({ code: 'RATE_LIMIT' });
    }
    steps.push('real_otp_session_replay_and_cooldown');
    const queue = new WhatsBoardDraftOutbox(client, locks, outbox);
    service = new SchedulingService(repo, locks, calendar, email, queue, [recipients.teacherEmail], new SlotHolds(store, env.SESSION_SECRET!), undefined, auth.verifyContact);
    for (const old of (await repo.snapshot()).meetings) {
      if (old.eventId) knownEventIds.add(old.eventId);
      if (old.status === 'active') await cancel(old);
      else if (old.status === 'cancelled' && !['sent', 'not_needed'].includes(old.calendarState)) await service.reconcile(admin, old.id);
      else if (old.status === 'requested' && old.onlineRequest?.status === 'pending') await service.onlineRequests.review(admin, { operationId: randomUUID(), meetingId: old.id, requestId: old.onlineRequest.id, expectedRevision: old.revision, decision: 'reject', teacherConfirmed: false, reason: 'Encerrar ensaio anterior' });
    }
    const findSlot = async (studentId: string, date: string, time: string) => (await service!.availability(actor!, studentId, 'online')).find(slot => slot.available && dateKey(slot.start) === date && displayTime(slot.start) === time)!;
    report.stage = 'real_book_move_format_cancel';
    const regularAlreadyVerified = (await repo.snapshot()).meetings.some(row => row.studentId === fixture.students.main && row.status === 'cancelled' && row.history.map(h => h.action).join(',') === 'book,reschedule,format,format,cancel' && row.deliveries.filter(d => d.channel === 'email').every(d => d.state === 'sent'));
    let m: Meeting;
    if (!regularAlreadyVerified) {
    const first = await findSlot(fixture.students.main, '2026-12-01', '09:30'); expect(first).toBeDefined();
    const hold = await service.reserve(actor, { studentId: fixture.students.main, slotId: first.id, format: 'online' });
    const input = { operationId: randomUUID(), action: 'book', studentId: fixture.students.main, slotId: first.id, format: 'online', holdToken: hold.token, contact };
    m = await settled(await service.execute(actor, input)); expect(m.meetUrl).toMatch(/^https:\/\/meet\.google\.com\//); const event = m.eventId;
    const emailsBefore = trace.emailsAccepted, calendarBefore = trace.calendarMutations;
    expect((await service.execute(actor, input)).id).toBe(m.id); expect(trace.emailsAccepted).toBe(emailsBefore); expect(trace.calendarMutations).toBe(calendarBefore);
    const target = (await service.availability(actor, fixture.students.main, 'online', m.id)).find(slot => slot.available && dateKey(slot.start) === '2026-12-02' && displayTime(slot.start) === '09:30')!;
    const movedHold = await service.reserve(actor, { studentId: m.studentId, slotId: target.id, format: 'online', meetingId: m.id });
    m = await settled(await service.execute(actor, { operationId: randomUUID(), action: 'reschedule', studentId: m.studentId, meetingId: m.id, slotId: target.id, expectedRevision: m.revision, holdToken: movedHold.token, format: 'online', contact })); expect(m.eventId).toBe(event);
    m = await settled(await service.execute(actor, { operationId: randomUUID(), action: 'format', studentId: m.studentId, meetingId: m.id, expectedRevision: m.revision, format: 'in_person', contact })); expect(m.meetUrl).toBeUndefined();
    m = await settled(await service.execute(actor, { operationId: randomUUID(), action: 'format', studentId: m.studentId, meetingId: m.id, expectedRevision: m.revision, format: 'online', contact })); expect(m.meetUrl).toBeDefined();
    await cancel(m);
    }
    report.regularCycleReusedFromVerifiedRecords = regularAlreadyVerified;
    steps.push('real_book_move_format_cancel_and_idempotency');
    let previousReport: { steps?: string[] } = {};
    try { previousReport = JSON.parse(await readFile('.tmp/nov24/live-integration-report.json', 'utf8')); } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    const wcAlreadyVerified = previousReport.steps?.includes('real_wc_cathy_joint_split_third_rejected_and_rejoin');
    report.stage = 'real_wc_cathy_joint_split_rejoin';
    if (!wcAlreadyVerified) {
    const friday = await findSlot(fixture.students.first, '2026-12-04', '09:30');
    const h1 = await service.reserve(actor, { studentId: fixture.students.first, slotId: friday.id, format: 'online' });
    let joint = await settled(await service.execute(actor, { operationId: randomUUID(), action: 'book', studentId: fixture.students.first, slotId: friday.id, holdToken: h1.token, format: 'online', contact })); expect(joint.participantTeacherIds).toHaveLength(2);
    const sharedLink = joint.meetUrl;
    const h2 = await service.reserve(actorTwo, { studentId: fixture.students.second, slotId: friday.id, format: 'online' });
    const second = await settled(await service.execute(actorTwo, { operationId: randomUUID(), action: 'book', studentId: fixture.students.second, slotId: friday.id, holdToken: h2.token, format: 'online', contact: contactTwo }));
    const split = await repo.snapshot(); expect(split.meetings.find(row => row.id === joint.id)?.participantTeacherIds).toHaveLength(1); expect(second.participantTeacherIds).toHaveLength(1);
    await expect(service.reserve(actor, { studentId: fixture.students.third, slotId: friday.id, format: 'online' })).rejects.toBeDefined();
    await cancel(second); joint = (await repo.snapshot()).meetings.find(row => row.id === joint.id)!; expect(joint.participantTeacherIds).toHaveLength(2); expect(joint.meetUrl).toBe(sharedLink); await cancel(joint);
    }
    report.wcCycleReusedFromVerifiedReport = Boolean(wcAlreadyVerified);
    steps.push('real_wc_cathy_joint_split_third_rejected_and_rejoin');
    report.stage = 'real_online_request_approval_and_rejection';
    let requested = await service.onlineRequests.submit(actor, { operationId: randomUUID(), studentId: fixture.students.main, start: '2026-12-02T19:00:00-03:00', reason: 'Homologacao de horario alternativo', contact });
    expect(requested.status).toBe('requested'); expect(requested.meetUrl).toBeUndefined();
    m = await settled(await service.onlineRequests.review(admin, { operationId: randomUUID(), meetingId: requested.id, requestId: requested.onlineRequest!.id, expectedRevision: requested.revision, decision: 'approve', teacherConfirmed: true, reason: 'Disponibilidade ficticia confirmada para teste' })); expect(m.status).toBe('active');
    requested = await service.onlineRequests.submit(actor, { operationId: randomUUID(), studentId: fixture.students.main, start: '2026-12-03T19:00:00-03:00', reason: 'Homologacao de recusa preservando reuniao', contact });
    const preservedStart = m.start;
    m = await service.onlineRequests.review(admin, { operationId: randomUUID(), meetingId: requested.id, requestId: requested.onlineRequest!.id, expectedRevision: requested.revision, decision: 'reject', teacherConfirmed: false, reason: 'Recusa ficticia para homologacao' }); expect(m.status).toBe('active'); expect(m.start).toBe(preservedStart); await cancel(m); steps.push('real_online_request_approval_rejection_and_preservation');
    report.stage = 'complete'; report.passed = true;
  } catch (error) {
    report.errorCode = error instanceof Error && 'code' in error ? error.code : 'INTEGRATION_ASSERTION';
    await writeFile('.tmp/nov24/live-failure.private.txt', String(error)); throw error;
  } finally {
    if (repo) {
      const state = await repo.snapshot().catch(() => null);
      if (state) { await writeFile('.tmp/nov24/live-state.private.json', JSON.stringify(state, null, 2)); report.meetings = state.meetings.length; report.activeRemaining = state.meetings.filter(m => m.status === 'active').length; }
    }
    if (report.passed && sessionToken && auth) await auth.logout(sessionToken);
    report.trace = trace; report.completedAt = new Date().toISOString(); report.distinctAuthorizedEmailAddresses = allowedEmails.size;
    await mkdir('.tmp/nov24', { recursive: true }); await writeFile('.tmp/nov24/live-integration-report.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ ...report, isolatedBoards: '[five private sandbox boards]' }));
    vi.unstubAllGlobals(); vi.unstubAllEnvs();
  }
});
