import { createHash, randomUUID } from 'node:crypto';
import { assertWrite, canStartScheduling, ownsMeeting } from './access';
import { DomainError, type Actor, type CalendarService, type Clock, type Meeting, type MessageService, type Repository, type ReservationLockProvider, type Snapshot } from './model';
import { buildDeliveries, buildTeachingDeliveries, deliveryContent } from './notifications';
import type { TemplateId } from './message-catalog';
import { canBook, canManage, systemClock } from './time';
import { holdRequestSchema, operationSchema, releaseHoldSchema } from './validation';
import { SlotHolds } from '../integrations/slot-holds';
import { OnlineRequests } from './online-requests';
import { assertSchedulingCampus, assertSchedulingFormat, canUseSlot } from './campus';
import { afterTeachingChange, participantKey, previewAllocation, teacherLocks, teacherResources, teachingSnapshot } from './co-teaching';
import { participantTeacherNames } from './teacher-names';
import { assertFamilyTimeAvailable, familyLocks, familyTimeConflict } from './family-conflicts';
export class SchedulingService {
  public readonly onlineRequests: OnlineRequests;
  constructor(public repo: Repository, private locks: ReservationLockProvider, private calendar: CalendarService, private email: MessageService, private whatsapp: MessageService, private adminEmails: string[], private holds: SlotHolds, private clock: Clock = systemClock, private verifyContact: (proof: string | undefined, email: string, actor: Actor) => boolean = () => false) {
    this.onlineRequests = new OnlineRequests(repo, locks, holds, clock, adminEmails, (m, s) => this.finishTeachingChange(m, s, afterTeachingChange(s, m)));
  }

  async availability(actor: Actor, studentId: string, format: string, meetingId?: string) {
    const s = teachingSnapshot(await this.repo.snapshot()), student = s.students.find(st => st.id === studentId);
    const current = s.meetings.find(m => m.id === meetingId);
    if (!student || actor.role === 'teacher') throw new DomainError('FORBIDDEN', 403);
    if (meetingId && (!current || current.studentId !== studentId || !ownsMeeting(actor, current))) throw new DomainError('FORBIDDEN', 403);
    assertSchedulingCampus(student);
    if (actor.role === 'guardian' && s.meetings.some(m => m.studentId === student.id && m.status === 'active' && !ownsMeeting(actor, m))) throw new DomainError('FORBIDDEN', 403);
    if (!canStartScheduling(actor, student) && !(current && ownsMeeting(actor, current) && current.studentId === studentId)) throw new DomainError('FORBIDDEN', 403);
    assertSchedulingFormat(student, format as 'online' | 'in_person');
    const resources = teacherResources(student);
    const blocks = await Promise.all(resources.map(id => this.holds.blockedSlots(actor, studentId, id, s.slots)));
    const blocked = new Map(resources.map((id, i) => [id, blocks[i]]));
    const ownerEmail = current?.ownerEmail ?? (actor.role === 'guardian' ? actor.email : undefined);
    return s.slots.filter(slot => slot.teacherId === student.teacherId && canUseSlot(student, slot, format as 'online' | 'in_person') && (!slot.studentId || slot.studentId === student.id) && slot.enabled && slot.formats.includes(format as 'online' | 'in_person')).map(slot => {
      const familyConflict = !!ownerEmail && canBook(slot, this.clock.now()) && familyTimeConflict(s.meetings, ownerEmail, slot, student.id);
      try {
        const planned = previewAllocation(student, slot, format as 'online' | 'in_person', s, meetingId, actor.email);
        return { ...slot, participantTeacherIds: planned.participantTeacherIds, participantTeacherNames: participantTeacherNames(planned, s.teachers), familyConflict, available: !familyConflict && canBook(slot, this.clock.now()) && planned.participantTeacherIds!.every(id => !blocked.get(id)?.has(slot.id)) };
      } catch (error) { if (!(error instanceof DomainError) || error.status !== 409) throw error; return { ...slot, available: false, familyConflict }; }
    });
  }

  async reserve(actor: Actor, input: unknown) {
    assertWrite(actor);
    const parsed = holdRequestSchema.safeParse(input);
    if (!parsed.success) throw new DomainError('VALIDATION', 422);
    const op = parsed.data, initial = teachingSnapshot(await this.repo.snapshot()), initialStudent = initial.students.find(s => s.id === op.studentId);
    if (!initialStudent) throw new DomainError('NOT_FOUND', 404);
    assertSchedulingCampus(initialStudent);
    assertSchedulingFormat(initialStudent, op.format);
    const initialCurrent = initial.meetings.find(meeting => meeting.id === op.meetingId);
    const ownerEmail = initialCurrent?.ownerEmail ?? (actor.role === 'guardian' ? actor.email : undefined);
    return this.locks.run([`student:${initialStudent.id}`, ...teacherLocks(initialStudent), ...familyLocks(ownerEmail)], async () => {
      const s = teachingSnapshot(await this.repo.snapshot()), student = s.students.find(st => st.id === op.studentId), current = s.meetings.find(m => m.id === op.meetingId);
      if (!student || student.teacherId !== initialStudent.teacherId || student.campus !== initialStudent.campus || student.session !== initialStudent.session || JSON.stringify(student.teachingRule) !== JSON.stringify(initialStudent.teachingRule)) throw new DomainError('STALE', 409);
      assertSchedulingCampus(student);
      assertSchedulingFormat(student, op.format);
      if (op.meetingId) {
        if (!current || current.studentId !== student.id || !ownsMeeting(actor, current)) throw new DomainError('FORBIDDEN', 403);
        if (current.ownerEmail !== initialCurrent?.ownerEmail) throw new DomainError('STALE', 409);
        if (current.status !== 'active') throw new DomainError('NOT_ACTIVE', 409);
        if (!canManage(actor.role, current.start, this.clock.now())) throw new DomainError('CUTOFF', 403);
      } else {
        if (!canStartScheduling(actor, student)) throw new DomainError('FORBIDDEN', 403);
        if (s.meetings.some(m => m.studentId === student.id && m.status === 'active')) throw new DomainError('DUPLICATE', 409);
      }
      const slot = s.slots.find(sl => sl.id === op.slotId && sl.teacherId === student.teacherId && (!sl.studentId || sl.studentId === student.id));
      if (!slot || !slot.enabled || !slot.formats.includes(op.format) || !canBook(slot, this.clock.now())) throw new DomainError('UNAVAILABLE', 409);
      if (ownerEmail) assertFamilyTimeAvailable(s.meetings, ownerEmail, slot, student.id);
      const planned = previewAllocation(student, slot, op.format, s, current?.id, actor.email);
      return this.holds.reserve(actor, student.id, slot, planned.participantTeacherIds, teacherResources(student));
    });
  }

  async releaseHold(actor: Actor, input: unknown) {
    assertWrite(actor);
    const parsed = releaseHoldSchema.safeParse(input);
    if (!parsed.success) throw new DomainError('VALIDATION', 422);
    const s = teachingSnapshot(await this.repo.snapshot()), student = s.students.find(st => st.id === parsed.data.studentId);
    if (!student) throw new DomainError('NOT_FOUND', 404);
      if (!canStartScheduling(actor, student) && !s.meetings.some(m => m.studentId === student.id && ownsMeeting(actor, m))) throw new DomainError('FORBIDDEN', 403);
    return this.locks.run([`student:${student.id}`, ...teacherLocks(student)], async () => {
      for (const id of teacherResources(student)) await this.holds.release(actor, student.id, id, parsed.data.holdToken);
      return { ok: true };
    });
  }

  async execute(actor: Actor, input: unknown) {
    assertWrite(actor);
    const parsed = operationSchema.safeParse(input);
    if (!parsed.success) throw new DomainError('VALIDATION', 422);
    const op = parsed.data;
    // Creation cannot borrow another meeting's owner or lock through a supplied ID.
    if (op.action === 'book' && op.meetingId !== undefined) throw new DomainError('VALIDATION', 422);
    // A teacher-wide lock deliberately serializes every interval, including cross-campus overlaps.
    const initial = teachingSnapshot(await this.repo.snapshot()), initialStudent = initial.students.find(s => s.id === op.studentId);
    if (!initialStudent) throw new DomainError('NOT_FOUND', 404);
    if (op.action !== 'cancel' || actor.role !== 'admin') assertSchedulingCampus(initialStudent);
    if (op.action !== 'cancel') assertSchedulingFormat(initialStudent, op.format);
    const initialCurrent = initial.meetings.find(meeting => meeting.id === op.meetingId);
    const ownerEmail = initialCurrent?.ownerEmail ?? (actor.role === 'admin' ? op.contact.email : actor.email);
    return this.locks.run([`operation:${op.operationId}`, `student:${initialStudent.id}`, ...teacherLocks(initialStudent), ...familyLocks(ownerEmail)], async () => {
      const s = teachingSnapshot(await this.repo.snapshot());
      const student = s.students.find(row => row.id === op.studentId);
      if (!student || student.teacherId !== initialStudent.teacherId || student.campus !== initialStudent.campus || student.session !== initialStudent.session || JSON.stringify(student.teachingRule) !== JSON.stringify(initialStudent.teachingRule)) throw new DomainError('STALE', 409);
      if (op.action !== 'cancel' || actor.role !== 'admin') assertSchedulingCampus(student);
      if (op.action !== 'cancel') assertSchedulingFormat(student, op.format);
      const fingerprint = createHash('sha256').update(JSON.stringify({ ...op, contactProof: undefined, holdToken: undefined, actor: actor.email })).digest('hex');
      const prior = s.meetings.find(m => m.history.some(h => h.operationId === op.operationId));
      if (prior) {
        const entry = prior.history.find(h => h.operationId === op.operationId)!;
        if (!ownsMeeting(actor, prior) || entry.fingerprint !== fingerprint) throw new DomainError('IDEMPOTENCY_CONFLICT', 409);
        // Do not reapply an older operation over a newer revision.
        return prior.history.at(-1)?.operationId === op.operationId ? this.finishTeachingChange(prior, s, s) : prior;
      }
      const current = s.meetings.find(m => m.id === op.meetingId);
      if (op.action !== 'book') {
        if (!current || current.studentId !== student.id) throw new DomainError('NOT_FOUND', 404);
        assertWrite(actor, current);
        if (current.ownerEmail !== initialCurrent?.ownerEmail) throw new DomainError('STALE', 409);
        if (op.action !== 'cancel' && current.campus && current.campus !== student.campus) throw new DomainError('STALE', 409);
        if (!teacherResources(student).includes(current.teacherId)) throw new DomainError('STALE', 409);
        if (current.status !== 'active') throw new DomainError('NOT_ACTIVE', 409);
        if (!canManage(actor.role, current.start, this.clock.now())) throw new DomainError('CUTOFF', 403);
        if (op.expectedRevision !== current.revision) throw new DomainError('STALE', 409);
      } else {
        if (!canStartScheduling(actor, student)) throw new DomainError('FORBIDDEN', 403);
        if (s.meetings.some(m => m.studentId === student.id && m.status === 'active')) throw new DomainError('DUPLICATE', 409);
      }
      const previousEmail = current?.contact.email ?? actor.email;
      // An authenticated administrator confirms the family relationship when creating a booking.
      const adminBooking = actor.role === 'admin' && op.action === 'book';
      if (!adminBooking && op.contact.email !== previousEmail && !this.verifyContact(op.contactProof, op.contact.email, actor)) throw new DomainError('VERIFY_EMAIL', 403);
      const slotId = op.action === 'cancel' || op.action === 'format' ? current!.slotId : op.slotId;
      // A teacher may remove availability after booking. Cancellation must still release the meeting.
      const slot = op.action === 'cancel' ? { id: current!.slotId, teacherId: current!.teacherId, start: current!.start, end: current!.end, formats: [current!.format], enabled: true } : s.slots.find(sl => sl.id === slotId && sl.teacherId === student.teacherId && (!sl.studentId || sl.studentId === student.id));
      if (!slot) throw new DomainError('UNAVAILABLE', 409);
      let planned = current;
      if (op.action !== 'cancel') {
        if (!slot.enabled || !slot.formats.includes(op.format)) throw new DomainError('FORMAT_UNAVAILABLE', 409);
        if (op.action === 'format' && (slot.start !== current!.start || slot.end !== current!.end)) throw new DomainError('STALE', 409);
        if ((op.action === 'book' || op.action === 'reschedule') && !canBook(slot, this.clock.now())) throw new DomainError('PAST_OR_SAME_DAY', 409);
        assertFamilyTimeAvailable(s.meetings, ownerEmail, slot, student.id);
        planned = previewAllocation(student, slot, op.format, s, current?.id, actor.role === 'admin' ? op.contact.email : actor.email);
        if (op.action === 'book' || op.action === 'reschedule') await this.holds.assertOwned(actor, student.id, slot, op.holdToken, planned.participantTeacherIds);
      }
      const m: Meeting = {
        id: current?.id ?? randomUUID(), studentId: student.id, teacherId: planned!.teacherId, slotId: slot.id, campus: current?.campus ?? student.campus,
        venueCampus: op.action === 'cancel' ? current!.venueCampus ?? (current!.format === 'in_person' ? current!.campus ?? student.campus : undefined) : op.format === 'in_person' ? slot.inPersonCampus ?? 'Park Way' : undefined,
        teachingRule: planned?.teachingRule, participantTeacherIds: planned?.participantTeacherIds, calendarParticipantKey: current?.calendarParticipantKey,
        ownerEmail: current?.ownerEmail ?? (actor.role === 'admin' ? op.contact.email : actor.email),
        contact: op.contact, start: slot.start, end: slot.end, format: op.action === 'cancel' ? current!.format : op.format,
        status: op.action === 'cancel' ? 'cancelled' : 'active', reason: op.action === 'cancel' ? op.reason : undefined,
        eventId: current?.eventId, calendarState: op.format === 'online' || current?.format === 'online' || current?.eventId ? 'pending' : 'not_needed',
        deliveries: current?.deliveries ?? [], revision: (current?.revision ?? 0) + 1, integrationOperationId: op.operationId,
        onlineRequest: current?.onlineRequest,
        history: [...current?.history ?? [], { operationId: op.operationId, fingerprint, action: op.action, actor: actor.email, actorRole: actor.role, at: this.clock.now().toISOString(), ...(current ? { previous: { slotId: current.slotId, format: current.format, status: current.status, start: current.start, end: current.end, campus: current.campus ?? student.campus, venueCampus: current.venueCampus, teachingRule: current.teachingRule } } : {}) }]
      };
      if (op.action === 'cancel' && m.onlineRequest?.status === 'pending') {
        m.onlineRequest = { ...m.onlineRequest, status: 'withdrawn', reviewedBy: actor.email, reviewedAt: this.clock.now().toISOString(), decisionReason: 'Meeting cancelled before review', audit: [...m.onlineRequest.audit, { operationId: op.operationId, fingerprint, action: 'withdraw', actor: actor.email, at: this.clock.now().toISOString(), reason: 'Meeting cancelled before review', start: m.onlineRequest.start, end: m.onlineRequest.end }] };
      }
      if (!m.ownerEmail) throw new DomainError('GUARDIAN_LINK_REQUIRED', 409);
      m.participationKey = m.teachingRule ? participantKey(m) : undefined;
      const teacher = s.teachers.find(t => t.id === m.teacherId)!;
      const additional = s.teachers.filter(t => t.id !== teacher.id && m.participantTeacherIds?.includes(t.id));
      m.deliveries = [...m.deliveries, ...buildDeliveries(op.action, op.operationId, m, student, teacher, this.adminEmails, additional)];
      // A single official record update moves the reservation; availability is derived from active PTSCs.
      afterTeachingChange(s, m);
      const saved = await this.repo.save(m, op.action === 'book');
      for (const id of teacherResources(student)) await this.holds.clearStudent(student.id, id);
      return this.finishTeachingChange(saved, s, afterTeachingChange(s, saved));
    });
  }

  async reconcile(actor: Actor, id: string) {
    if (actor.role !== 'admin') throw new DomainError('FORBIDDEN', 403);
    const s = teachingSnapshot(await this.repo.snapshot()), m = s.meetings.find(m => m.id === id);
    if (!m) throw new DomainError('NOT_FOUND', 404);
    const student = s.students.find(st => st.id === m.studentId)!;
    return this.locks.run([`student:${m.studentId}`, ...teacherLocks(student)], async () => {
      const fresh = teachingSnapshot(await this.repo.snapshot());
      const current = structuredClone(fresh.meetings.find(row => row.id === id)!);
      if (current.status === 'active' && current.format === 'online') current.calendarState = 'pending';
      const next = { ...fresh, meetings: fresh.meetings.map(row => row.id === id ? current : row) };
      return this.finishTeachingChange(current, fresh, next);
    });
  }

  private isRequestNotice(m: Meeting) {
    return m.status !== 'cancelled' && m.onlineRequest && ['pending', 'rejected'].includes(m.onlineRequest.status) && (!m.integrationOperationId || m.onlineRequest.audit.at(-1)?.operationId === m.integrationOperationId);
  }

  private async finishTeachingChange(meeting: Meeting, before: Snapshot, next: Snapshot) {
    if (this.isRequestNotice(meeting)) return this.finish(meeting, next);
    const sourceRule = before.meetings.find(m => m.id === meeting.id)?.teachingRule?.key ?? meeting.history.at(-1)?.previous?.teachingRule?.key;
    const keys = [sourceRule, meeting.teachingRule?.key].filter(Boolean);
    const ready = (m: Meeting) => ['not_needed', 'sent', 'demo'].includes(m.calendarState);
    const affected = next.meetings.filter(m => m.id === meeting.id || keys.some(key => m.teachingRule?.key === key || m.history.at(-1)?.previous?.teachingRule?.key === key) && (m.status === 'active' || !ready(m)));
    const order = (m: Meeting) => {
      const old = m.calendarParticipantKey?.split('|') ?? [], current = m.participantTeacherIds ?? [m.teacherId];
      if (m.status === 'cancelled' || old.some(id => !current.includes(id))) return 0;
      if (m.id === meeting.id || m.history.at(-1)?.previous?.start && +new Date(m.history.at(-1)!.previous!.start!) !== +new Date(m.start)) return 1;
      return 2;
    };
    affected.sort((a, b) => order(a) - order(b));
    const completed: Meeting[] = [];
    // Remove/move old invitations before gaining participants. Send notices only after the whole group is consistent.
    for (const row of affected) {
      let projected = structuredClone(row);
      if (projected.status === 'active' && projected.teachingRule && projected.participationKey !== participantKey(projected)) {
        const previous = projected.participationKey?.split('|') ?? [projected.teacherId];
        projected.participationKey = participantKey(projected); projected.revision++;
        projected.deliveries.push(...buildTeachingDeliveries(meeting.history.at(-1)?.operationId ?? `reconcile:${meeting.id}`, projected, next.students.find(s => s.id === projected.studentId)!, next.teachers, previous));
        projected = await this.repo.save(projected, false);
      }
      const updated = await this.finish(projected, next, false);
      if (!ready(updated)) return updated.id === meeting.id ? updated : this.repo.save({ ...completed.find(m => m.id === meeting.id) ?? meeting, calendarState: 'pending', meetUrl: undefined }, false);
      completed.push(updated);
    }
    let result = meeting;
    for (const row of completed) { const updated = await this.finish(row, next); if (updated.id === meeting.id) result = updated; }
    return result;
  }

  private async finish(meeting: Meeting, s: Snapshot, notify = true) {
    let m = structuredClone(meeting);
    const student = s.students.find(st => st.id === m.studentId)!, teacher = s.teachers.find(t => t.id === m.teacherId)!;
    const additional = s.teachers.filter(t => t.id !== teacher.id && m.participantTeacherIds?.includes(t.id));
    const requestNotice = this.isRequestNotice(m);
    if (!requestNotice && m.status === 'active' && m.format === 'online' && m.teachingRule && m.calendarParticipantKey !== participantKey(m)) m.calendarState = 'pending';
    if (!requestNotice && m.calendarState !== 'not_needed' && m.calendarState !== 'sent' && m.calendarState !== 'demo') {
      try { const result = await this.calendar.sync(m, student, teacher, additional); m = { ...m, eventId: result.eventId, meetUrl: result.meetUrl, meetAccess: result.meetAccess, calendarState: result.state, calendarParticipantKey: result.state === 'sent' || result.state === 'demo' ? participantKey(m) : undefined }; }
      catch { m.calendarState = 'failed'; m.meetUrl = undefined; }
      m = await this.repo.save(m, false);
    }
    // An online confirmation waits for Calendar; never send an invented or stale Meet link.
    if (!requestNotice && !['not_needed', 'sent', 'demo'].includes(m.calendarState)) return m;
    if (!requestNotice && m.status === 'active' && m.format === 'online' && m.calendarState === 'sent' && !/^https:\/\/meet\.google\.com\/[a-z-]+$/.test(m.meetUrl ?? '')) return this.repo.save({ ...m, calendarState: 'failed' }, false);
    if (!notify) return m;
    const entry = m.history.at(-1);
    const operationId = m.integrationOperationId ?? (requestNotice ? m.onlineRequest!.audit.at(-1)?.operationId : entry?.operationId);
    if (!operationId) return m;
    const supersede = async (d: Meeting['deliveries'][number]) => {
      try {
        if (d.queueItemId && !await this.whatsapp.supersede?.(d)) return;
        d.state = 'superseded';
      } catch { d.state = 'uncertain'; }
      m = await this.repo.save(m, false);
    };
    for (let i = 0; i < m.deliveries.length; i++) {
      const d = m.deliveries[i];
      if (d.state !== 'pending' && d.state !== 'failed') continue;
      if ((!d.id.startsWith(`${operationId}:`) && !d.assignmentKey) || d.assignmentKey && d.assignmentKey !== participantKey(m)) { await supersede(d); continue; }
      const deliveryTeacher = s.teachers.find(t => t.id === d.teacherId) ?? teacher;
      const context = ['T13', 'T14', 'T17'].includes(d.templateId ?? '') && m.onlineRequest?.contact ? { ...m, contact: m.onlineRequest.contact } : m;
      const content = deliveryContent(entry?.action ?? 'book', d.recipient, context, student, teacher, additional, deliveryTeacher, d.templateId as TemplateId | undefined);
      // A staged draft is immutable. Withdraw an obsolete one; current assignment notices carry the update.
      if (d.queueItemId) { if (d.text !== content.text) await supersede(d); continue; }
      Object.assign(d, content);
      if (d.channel === 'whatsapp') {
        const recipientTeacher = s.teachers.find(t => d.teacherId ? t.id === d.teacherId : t.id === teacher.id);
        const phone = d.recipient === 'guardian' ? context.contact.phone : d.recipient === 'teacher' ? recipientTeacher?.phone : '';
        const consent = d.recipient === 'guardian' ? context.contact.whatsappConsent : d.recipient === 'teacher' && recipientTeacher?.whatsappConsent;
        // A queued delivery keeps its recipient. A changed/removed board phone requires review, not retargeting.
        if (!phone || phone !== d.to || !consent) { d.state = 'failed'; m = await this.repo.save(m, false); continue; }
      }
      // Persist uncertainty BEFORE sending. An interrupted delivery needs provider reconciliation, never blind retry.
      d.state = 'uncertain'; m = await this.repo.save(m, false);
      try {
        const result = await (d.channel === 'email' ? this.email : this.whatsapp).send(d);
        if (typeof result === 'string') m.deliveries[i].state = result;
        else {
          m.deliveries[i].state = result.state;
          if ('providerMessageId' in result) m.deliveries[i].providerMessageId = result.providerMessageId;
          if ('queueItemId' in result) m.deliveries[i].queueItemId = result.queueItemId;
        }
      }
      catch { m.deliveries[i].state = 'uncertain'; }
      m = await this.repo.save(m, false);
    }
    return m;
  }
}
