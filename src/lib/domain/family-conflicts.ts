import { createHash } from 'node:crypto';
import { DomainError, type Meeting } from './model';
import { normalizeEmail } from './validation';
import { overlaps } from './time';

/** Shared across teachers, students and sessions without putting the email in lock keys. */
export function familyLocks(ownerEmail?: string) {
  return ownerEmail ? [`guardian:${createHash('sha256').update(normalizeEmail(ownerEmail)).digest('hex')}`] : [];
}

export function assertFamilyTimeAvailable(meetings: Meeting[], ownerEmail: string, interval: Pick<Meeting, 'start' | 'end'>, studentId: string) {
  const owner = normalizeEmail(ownerEmail);
  if (meetings.some(meeting => meeting.status === 'active' && meeting.studentId !== studentId && normalizeEmail(meeting.ownerEmail) === owner && overlaps(meeting, interval))) {
    // Do not reveal which child, teacher or contact owns the conflicting record.
    throw new DomainError('FAMILY_TIME_CONFLICT', 409);
  }
}

export function familyTimeConflict(meetings: Meeting[], ownerEmail: string, interval: Pick<Meeting, 'start' | 'end'>, studentId: string) {
  try { assertFamilyTimeAvailable(meetings, ownerEmail, interval, studentId); return false; }
  catch (error) { if (error instanceof DomainError && error.code === 'FAMILY_TIME_CONFLICT') return true; throw error; }
}
