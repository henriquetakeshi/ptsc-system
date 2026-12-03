import type { NextRequest } from 'next/server';
import { runtime } from '@/lib/runtime';
import { body, demoGuard, json, safe, sameOrigin } from '@/lib/http';
import { DomainError } from '@/lib/domain/model';
import { visibleSnapshot } from '@/lib/domain/access';
import { canManage } from '@/lib/domain/time';
import { searchSchedulingStudents } from '@/lib/domain/student-search';
import { canScheduleStudent } from '@/lib/domain/campus';
export const dynamic = 'force-dynamic';
export async function GET(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  return safe(async () => {
    const app = await runtime(); demoGuard(request, app.demo);
    const actor = await app.auth.session(request.cookies.get('ptsc_session')?.value);
    const { action } = await context.params;
    if (!actor) {
      if (action === 'bootstrap') return json({ actor: null, demo: app.demo });
      throw new DomainError('UNAUTHENTICATED', 401);
    }
    if (action === 'meet-access') return json(await app.meetMaintenance.list(actor));
    if (action === 'availability') return json(await app.scheduling.availability(actor, request.nextUrl.searchParams.get('studentId') ?? '', request.nextUrl.searchParams.get('format') ?? '', request.nextUrl.searchParams.get('meetingId') ?? undefined));
    if (action !== 'bootstrap') throw new DomainError('NOT_FOUND', 404);
    const snapshot = await app.repo.snapshot(), visible = visibleSnapshot(actor, snapshot);
    // Remove provider destinations and internal audit identity from guardian responses.
    const meetings = visible.meetings.map(m => {
      if ('deliveries' in m && actor.role === 'guardian') return { ...m, ownerEmail: undefined, onlineRequest: m.onlineRequest ? { ...m.onlineRequest, requestedBy: undefined, reviewedBy: undefined, audit: undefined } : undefined, deliveries: m.deliveries.filter(d => d.id.startsWith(m.history.at(-1)?.operationId ?? 'none')).map(d => ({ ...d, to: d.recipient === 'guardian' ? d.to : '' })), history: m.history.map(h => ({ ...h, actor: '', fingerprint: '' })), canManage: canManage(actor.role, m.start, new Date()) };
      return { ...m, canManage: canManage(actor.role, m.start, new Date()) };
    });
    return json({ ...visible, meetings, ...(actor.role === 'admin' ? { unassignedStudents: snapshot.students.filter(s => canScheduleStudent(s) && !s.teacherId).length } : {}), actor: { email: actor.email, role: actor.role, teacherId: actor.teacherId, expires: actor.expires }, demo: app.demo, serverNow: new Date().toISOString(), writesEnabled: app.writesEnabled, whatsappPending: app.whatsappPending });
  });
}
export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  return safe(async () => {
    sameOrigin(request);
    const app = await runtime(); demoGuard(request, app.demo);
    const actor = await app.auth.session(request.cookies.get('ptsc_session')?.value);
    if (!actor) throw new DomainError('UNAUTHENTICATED', 401);
    const { action } = await context.params, input = await body(request);
    if (action === 'students') {
      return json(await searchSchedulingStudents(actor, app.repo, app.auth.rate.bind(app.auth), input));
    }
    await app.auth.rate(`operations:${actor.sessionId}`, 80, 300);
    if (action === 'meet-access' && input.dryRun !== false) return json(await app.meetMaintenance.run(actor, input));
    if (!app.writesEnabled) throw new DomainError('WRITES_DISABLED', 503);
    if (action === 'meet-access') return json(await app.meetMaintenance.run(actor, input));
    if (action === 'hold') return json(await app.scheduling.reserve(actor, input));
    if (action === 'release-hold') return json(await app.scheduling.releaseHold(actor, input));
    const meeting = action === 'operate' ? await app.scheduling.execute(actor, input) : action === 'request-online' ? await app.scheduling.onlineRequests.submit(actor, input) : action === 'review-online' ? await app.scheduling.onlineRequests.review(actor, input) : action === 'reconcile' ? await app.scheduling.reconcile(actor, String(input.meetingId ?? '')) : null;
    if (!meeting) throw new DomainError('NOT_FOUND', 404);
    return json({ id: meeting.id, revision: meeting.revision, status: meeting.status, requestStatus: meeting.onlineRequest?.status, calendarState: meeting.calendarState, deliveries: meeting.deliveries.map(d => ({ channel: d.channel, state: d.state, recipient: d.recipient })) });
  });
}
