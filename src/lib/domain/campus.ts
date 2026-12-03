import { DomainError, type Format, type Slot, type Snapshot, type Student } from './model';
import { dateKey } from './time';

/** Academic eligibility is independent of the approved physical meeting location. */
export function canScheduleStudent(student: Pick<Student, 'campus'> | undefined) {
  return student?.campus === 'Park Way' || student?.campus === 'IATE';
}

export function assertSchedulingCampus(student: Pick<Student, 'campus'>) {
  if (!canScheduleStudent(student)) throw new DomainError('CAMPUS_NOT_ELIGIBLE', 403);
}

export function assertSchedulingFormat(student: Pick<Student, 'campus' | 'teacherId'>, format: Format) {
  assertSchedulingCampus(student);
  if (!['in_person', 'online'].includes(format)) throw new DomainError('VALIDATION', 422);
  if (!student.teacherId) throw new DomainError('TEACHER_UNASSIGNED', 409);
}

/** Physical offers belong to a venue; online offers are shared across academic campuses. */
export function canUseSlot(student: Pick<Student, 'campus'>, slot: Slot, format: Format) {
  const venue = slot.inPersonCampus ?? 'Park Way';
  return format === 'online' || venue === student.campus || student.campus === 'IATE' && venue === 'Park Way' && new Date(`${dateKey(slot.start)}T12:00:00Z`).getUTCDay() === 5;
}

export function assertTeacherAttendance(snapshot: Snapshot, teacherIds: string[], start: string) {
  if (snapshot.unavailableDates?.some(d => teacherIds.includes(d.teacherId) && d.date === dateKey(start))) throw new DomainError('UNAVAILABLE', 409);
}
