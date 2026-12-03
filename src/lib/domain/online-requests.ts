import { createHash, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { canStartScheduling, ownsMeeting } from './access';
import { PTSC_CAMPAIGN_DATES } from './campaign';
import { DomainError, type Actor, type Clock, type Meeting, type OnlineRequestAudit, type Repository, type ReservationLockProvider, type Slot, type Snapshot } from './model';
import { MEETING_MINUTES } from './scheduling-policy';
import { canBook, canManage, dateKey } from './time';
import { contactSchema } from './validation';
import { buildRequestDeliveries } from './notifications';
import type { SlotHolds } from '../integrations/slot-holds';
import { assertSchedulingCampus, assertSchedulingFormat, assertTeacherAttendance } from './campus';
import { afterTeachingChange, allocation, participantKey, teacherLocks, teacherResources, teachingSnapshot } from './co-teaching';
import { assertFamilyTimeAvailable, familyLocks } from './family-conflicts';

const submitSchema = z.object({ operationId: z.string().uuid(), studentId: z.string().min(1).max(100), start: z.iso.datetime({ offset: true }), format: z.enum(['in_person', 'online']).default('online'), reason: z.string().trim().min(5).max(500), contact: contactSchema }).strict();
const reviewSchema = z.object({ operationId: z.string().uuid(), meetingId: z.string().min(1).max(100), requestId: z.string().uuid(), expectedRevision: z.number().int().positive(), decision: z.enum(['approve', 'reject']), teacherConfirmed: z.boolean(), reason: z.string().trim().max(500) }).strict();
const digest = (data: unknown) => createHash('sha256').update(JSON.stringify(data)).digest('hex');

export class OnlineRequests {
  constructor(private repo: Repository, private locks: ReservationLockProvider, private holds: SlotHolds, private clock: Clock, private adminEmails: string[], private finish: (m: Meeting, s: Snapshot) => Promise<Meeting>) {}

  private interval(start: string): Pick<Slot, 'start' | 'end'> {
    const time = new Date(start), end = new Date(+time + MEETING_MINUTES * 60000);
    if (!Number.isFinite(+time) || time.getUTCSeconds() || time.getUTCMilliseconds() || !PTSC_CAMPAIGN_DATES.includes(dateKey(time) as typeof PTSC_CAMPAIGN_DATES[number]) || dateKey(time) !== dateKey(end)) throw new DomainError('REQUEST_TIME', 422);
    return { start: time.toISOString(), end: end.toISOString() };
  }

  async submit(actor: Actor, input: unknown) {
    if (actor.role !== 'guardian') throw new DomainError('FORBIDDEN', 403);
    const parsed = submitSchema.safeParse(input);
    if (!parsed.success) throw new DomainError('VALIDATION', 422);
    const op = parsed.data, initial = await this.repo.snapshot(), st = initial.students.find(s => s.id === op.studentId);
    if (!st) throw new DomainError('NOT_FOUND', 404);
    assertSchedulingCampus(st);
    assertSchedulingFormat(st, op.format);
    return this.locks.run([`operation:${op.operationId}`, `student:${st.id}`, ...teacherLocks(st), ...familyLocks(actor.email)], async () => {
      const s = teachingSnapshot(await this.repo.snapshot()), student = s.students.find(row => row.id === st.id);
      if (!student || student.teacherId !== st.teacherId || student.campus !== st.campus || student.session !== st.session) throw new DomainError('STALE', 409);
      assertSchedulingCampus(student);
      assertSchedulingFormat(student, op.format);
      const active = s.meetings.find(m => m.studentId === student.id && m.status === 'active');
      if (!(active ? ownsMeeting(actor, active) : canStartScheduling(actor, student))) throw new DomainError('FORBIDDEN', 403);
      if (active?.campus && active.campus !== student.campus) throw new DomainError('STALE', 409);
      if (op.contact.email !== actor.email) throw new DomainError('VERIFY_EMAIL', 403);
      const { format: requestedFormat, ...legacyInput } = op;
      // Requests sent by an older open page retain their original idempotency fingerprint.
      const fingerprint = digest({ ...(Object.hasOwn(input as object, 'format') ? op : legacyInput), actor: actor.email });
      const prior = s.meetings.find(m => m.onlineRequest?.audit.some(a => a.operationId === op.operationId));
      if (prior) {
        if (!ownsMeeting(actor, prior) || prior.onlineRequest!.audit.find(a => a.operationId === op.operationId)!.fingerprint !== fingerprint) throw new DomainError('IDEMPOTENCY_CONFLICT', 409);
        return this.finish(prior, s);
      }
      if (s.meetings.some(m => m.studentId === student.id && m.onlineRequest?.status === 'pending')) throw new DomainError('REQUEST_PENDING', 409);
      if (active && !canManage(actor.role, active.start, this.clock.now())) throw new DomainError('CUTOFF', 403);
      const interval = this.interval(op.start);
      assertTeacherAttendance(s, teacherResources(student), interval.start);
      if (!canBook(interval, this.clock.now())) throw new DomainError('PAST_OR_SAME_DAY', 409);
      assertFamilyTimeAvailable(s.meetings, active?.ownerEmail ?? actor.email, interval, student.id);
      const audit: OnlineRequestAudit = { operationId: op.operationId, fingerprint, action: 'submit', actor: actor.email, at: this.clock.now().toISOString(), reason: op.reason, ...interval };
      const m: Meeting = active ? structuredClone(active) : {
        id: randomUUID(), studentId: student.id, teacherId: student.teacherId, slotId: `online-request:${op.operationId}`, ownerEmail: actor.email, contact: op.contact, campus: student.campus,
        ...interval, format: requestedFormat, status: 'requested', revision: 0, calendarState: 'not_needed', deliveries: [], history: []
      };
      m.campus ??= student.campus;
      const venueCampus = requestedFormat === 'in_person' ? student.campus === 'IATE' && new Date(interval.start).getUTCDay() === 5 ? 'Park Way' as const : student.campus : undefined;
      if (!active) m.venueCampus = venueCampus;
      m.onlineRequest = { id: op.operationId, status: 'pending', ...interval, format: requestedFormat, venueCampus, reason: op.reason, contact: op.contact, requestedBy: actor.email, requestedAt: audit.at, audit: [...m.onlineRequest?.audit ?? [], audit] };
      m.revision++;
      m.integrationOperationId = op.operationId;
      // Receipt messages acknowledge review only; proposals never occupy time or create Calendar events.
      const teacher = s.teachers.find(t => t.id === student.teacherId)!;
      m.deliveries.push(...buildRequestDeliveries('submit', op.operationId, m, student, teacher, this.adminEmails));
      return this.finish(await this.repo.save(m, !active), s);
    });
  }

  async review(actor: Actor, input: unknown) {
    if (actor.role !== 'admin') throw new DomainError('FORBIDDEN', 403);
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) throw new DomainError('VALIDATION', 422);
    const op = parsed.data, initial = await this.repo.snapshot(), initialMeeting = initial.meetings.find(m => m.id === op.meetingId);
    if (!initialMeeting) throw new DomainError('NOT_FOUND', 404);
    const initialStudent = initial.students.find(st => st.id === initialMeeting.studentId);
    if (!initialStudent) throw new DomainError('STALE', 409);
    return this.locks.run([`operation:${op.operationId}`, `student:${initialMeeting.studentId}`, ...teacherLocks(initialStudent), ...familyLocks(initialMeeting.ownerEmail)], async () => {
      const s = teachingSnapshot(await this.repo.snapshot()), m = structuredClone(s.meetings.find(row => row.id === op.meetingId)), fingerprint = digest({ ...op, actor: actor.email });
      if (!m?.onlineRequest) throw new DomainError('NOT_FOUND', 404);
      if (m.ownerEmail !== initialMeeting.ownerEmail) throw new DomainError('STALE', 409);
      if (op.decision === 'approve') {
        const student = s.students.find(st => st.id === m.studentId);
        if (!student) throw new DomainError('STALE', 409);
        assertSchedulingCampus(student);
        assertSchedulingFormat(student, m.onlineRequest.format ?? 'online');
        if (student.campus !== initialStudent.campus || student.teacherId !== initialStudent.teacherId || student.session !== initialStudent.session || m.campus && m.campus !== student.campus) throw new DomainError('STALE', 409);
      }
      const request = m.onlineRequest, prior = request.audit.find(a => a.operationId === op.operationId);
      if (prior) {
        if (prior.fingerprint !== fingerprint) throw new DomainError('IDEMPOTENCY_CONFLICT', 409);
        return request.status === 'approved' && m.history.at(-1)?.operationId === op.operationId ? this.finish(m, s) : m;
      }
      if (request.id !== op.requestId || m.revision !== op.expectedRevision) throw new DomainError('STALE', 409);
      if (request.status !== 'pending' || !['active', 'requested'].includes(m.status)) throw new DomainError('NOT_ACTIVE', 409);
      const at = this.clock.now().toISOString();
      if (op.decision === 'approve') {
        if (!op.teacherConfirmed) throw new DomainError('TEACHER_CONFIRMATION', 422);
        const interval = this.interval(request.start), student = s.students.find(st => st.id === m.studentId);
        if (!student || !teacherResources(student).includes(m.teacherId)) throw new DomainError('STALE', 409);
        m.campus ??= student.campus;
        if (!canBook(interval, this.clock.now())) throw new DomainError('PAST_OR_SAME_DAY', 409);
        assertFamilyTimeAvailable(s.meetings, m.ownerEmail, interval, m.studentId);
        if (s.meetings.some(row => row.id !== m.id && row.status === 'active' && row.studentId === m.studentId)) throw new DomainError('DUPLICATE', 409);
        const format = request.format ?? 'online';
        const venueCampus = format === 'in_person' ? student.campus === 'IATE' && new Date(interval.start).getUTCDay() === 5 ? 'Park Way' as const : student.campus : undefined;
        const slot: Slot = { id: `online-approved:${request.id}`, teacherId: student.teacherId, studentId: m.studentId, ...interval, formats: [format], enabled: true, inPersonCampus: venueCampus };
        const assignment = allocation(student, slot, format, s, m.id, true);
        afterTeachingChange(s, { ...m, ...interval, ...assignment, slotId: slot.id, format, venueCampus, status: 'active' });
        await this.holds.reserve(actor, m.studentId, slot, assignment.participantTeacherIds, teacherResources(student));
        const action = m.status === 'active' ? 'reschedule' as const : 'book' as const;
        m.history.push({ operationId: op.operationId, fingerprint, action, actor: actor.email, actorRole: actor.role, at, ...(m.status === 'active' ? { previous: { slotId: m.slotId, format: m.format, status: m.status, start: m.start, end: m.end, campus: m.campus, venueCampus: m.venueCampus, teachingRule: m.teachingRule } } : {}) });
        const calendarState = format === 'online' || m.format === 'online' || m.eventId ? 'pending' : 'not_needed';
        Object.assign(m, interval, assignment, { slotId: slot.id, format, venueCampus, status: 'active', calendarState });
        m.participationKey = m.teachingRule ? participantKey(m) : undefined;
        const teacher = s.teachers.find(t => t.id === m.teacherId)!;
        m.deliveries.push(...buildRequestDeliveries('approve', op.operationId, m, student, teacher, this.adminEmails, s.teachers.filter(t => t.id !== teacher.id && m.participantTeacherIds?.includes(t.id))));
      } else if (m.status === 'requested') m.status = 'rejected';
      request.status = op.decision === 'approve' ? 'approved' : 'rejected';
      request.reviewedBy = actor.email; request.reviewedAt = at; request.decisionReason = op.reason;
      request.audit.push({ operationId: op.operationId, fingerprint, action: op.decision, actor: actor.email, at, reason: op.reason, start: request.start, end: request.end });
      m.revision++;
      m.integrationOperationId = op.operationId;
      if (op.decision === 'reject') {
        const student = s.students.find(st => st.id === m.studentId)!, teacher = s.teachers.find(t => t.id === m.teacherId)!;
        m.deliveries.push(...buildRequestDeliveries('reject', op.operationId, m, student, teacher, this.adminEmails));
      }
      const saved = await this.repo.save(m, false);
      if (op.decision === 'reject') return this.finish(saved, s);
      for (const id of teacherResources(s.students.find(st => st.id === m.studentId)!)) await this.holds.clearStudent(m.studentId, id);
      return this.finish(saved, s);
    });
  }
}
