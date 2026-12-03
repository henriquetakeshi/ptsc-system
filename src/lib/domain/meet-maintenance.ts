import { z } from 'zod';
import { createHash } from 'node:crypto';
import { DomainError, type Actor, type CalendarService, type Repository, type ReservationLockProvider } from './model';
import { teacherLocks } from './co-teaching';
const input = z.object({ meetingId: z.string().min(1).max(150), expectedRevision: z.number().int().positive(), dryRun: z.boolean().default(true), approvalReference: z.string().min(5).max(200).optional() }).strict();

/** Operator-only admission maintenance, using the very same reservation locks as booking. */
export class MeetMaintenance {
  constructor(private repo: Repository, private locks: ReservationLockProvider, private calendar: CalendarService) {}
  async list(actor: Actor) {
    if (actor.role !== 'admin') throw new DomainError('FORBIDDEN', 403);
    const snapshot = await this.repo.snapshot();
    return snapshot.meetings.filter(m => m.status === 'active' && m.format === 'online').map(m => ({ meetingId: m.id, revision: m.revision, campus: m.campus ?? snapshot.students.find(s => s.id === m.studentId)?.campus, eventPresent: !!m.eventId, linkPresent: !!m.meetUrl }));
  }
  async run(actor: Actor, value: unknown) {
    if (actor.role !== 'admin') throw new DomainError('FORBIDDEN', 403);
    const parsed = input.safeParse(value);
    if (!parsed.success || !parsed.data.dryRun && !parsed.data.approvalReference) throw new DomainError('VALIDATION', 422);
    const request = parsed.data, initial = await this.repo.snapshot(), original = initial.meetings.find(m => m.id === request.meetingId);
    if (!original) throw new DomainError('NOT_FOUND', 404);
    const student = initial.students.find(s => s.id === original.studentId);
    if (!student || !this.calendar.access) throw new DomainError('MEET_MAINTENANCE_UNAVAILABLE', 503);
    const execute = async () => {
      const snapshot = request.dryRun ? initial : await this.repo.snapshot(), m = snapshot.meetings.find(m => m.id === original.id), currentStudent = snapshot.students.find(s => s.id === student.id);
      if (!m || !currentStudent || m.revision !== request.expectedRevision || m.eventId !== original.eventId || m.meetUrl !== original.meetUrl || JSON.stringify(teacherLocks(student)) !== JSON.stringify(teacherLocks(currentStudent))) throw new DomainError('STALE', 409);
      const result = await this.calendar.access!(m, request.dryRun);
      // Do not save a business record, call notifications, or reconcile Calendar writes here.
      return { meetingId: m.id, revision: m.revision, dryRun: request.dryRun, approvalReference: request.approvalReference, actor: actor.email, linkHash: m.meetUrl ? createHash('sha256').update(m.meetUrl).digest('hex') : undefined, ...result };
    };
    return request.dryRun ? execute() : this.locks.run([`student:${student.id}`, ...teacherLocks(student)], execute);
  }
}
