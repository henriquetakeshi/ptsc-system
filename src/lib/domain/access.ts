import { DomainError, type Actor, type Meeting, type Snapshot, type Student, type StudentSearchSnapshot } from './model';
import { canScheduleStudent } from './campus';
import { searchName } from './validation';
import { teachingSnapshot } from './co-teaching';
import { participantTeacherNames } from './teacher-names';
import { studentSearchQuery, STUDENT_SEARCH } from './student-search-query';
// Prior board e-mails are display hints, not a prerequisite for a first booking.
export function ownsStudent(actor: Actor, student: Student) { return actor.role === 'admin' || actor.role === 'guardian' && student.guardianEmails.includes(actor.email); }
export function canStartScheduling(actor: Actor, student: Student) { return (actor.role === 'admin' || actor.role === 'guardian') && canScheduleStudent(student); }
export function findSchedulingStudents(actor: Actor, snapshot: StudentSearchSnapshot, name: string) {
  if (!studentSearchQuery.safeParse(name).success) return [];
  const query = searchName(name), teachers = new Map(snapshot.teachers.map(t => [t.id, t.name]));
  const otherBookings = new Set(snapshot.meetings.filter(m => m.status === 'active' && m.ownerEmail !== actor.email).map(m => m.studentId));
  return snapshot.students.filter(student => canStartScheduling(actor, student) && searchName(student.name).includes(query) && (actor.role === 'admin' || !otherBookings.has(student.id)))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }) || a.session.localeCompare(b.session) || a.id.localeCompare(b.id))
    .slice(0, STUDENT_SEARCH.maxResults)
    .map(student => ({ id: student.id, name: student.name, session: student.session, campus: student.campus, teacherId: student.teacherId, teacherName: teachers.get(student.teacherId) ?? '' }));
}
export function ownsMeeting(actor: Actor, meeting: Meeting) { return actor.role === 'admin' || actor.role === 'guardian' && meeting.ownerEmail === actor.email || actor.role === 'teacher' && !!actor.teacherId && (meeting.participantTeacherIds ?? [meeting.teacherId]).includes(actor.teacherId); }
export function assertWrite(actor: Actor, meeting?: Meeting) { if (actor.role === 'teacher' || meeting && !ownsMeeting(actor, meeting)) throw new DomainError('FORBIDDEN', 403); }
export function visibleSnapshot(actor: Actor, s: Snapshot) {
  s = teachingSnapshot(s);
  const meetings = s.meetings.filter(m => ownsMeeting(actor, m) && (actor.role !== 'guardian' || canScheduleStudent(s.students.find(st => st.id === m.studentId))) && (actor.role !== 'teacher' || m.status === 'active' || m.status === 'cancelled'));
  const students = s.students.filter(st => (actor.role !== 'guardian' || canScheduleStudent(st)) && (ownsStudent(actor, st) || meetings.some(m => m.studentId === st.id)));
  const teachers = s.teachers.filter(t => actor.role === 'admin' || actor.role === 'teacher' && actor.teacherId === t.id || students.some(st => st.teacherId === t.id) || meetings.some(m => m.participantTeacherIds?.includes(t.id))).map(t => ({ id: t.id, name: t.name }));
  return {
    students: students.map(s => ({ id: s.id, name: s.name, session: s.session, campus: s.campus, teacherId: s.teacherId })), teachers,
    meetings: meetings.map(m => actor.role === 'teacher' ? {
      id: m.id, studentId: m.studentId, campus: m.campus ?? s.students.find(st => st.id === m.studentId)?.campus, venueCampus: m.venueCampus, teacherId: m.teacherId, participantTeacherIds: m.participantTeacherIds, participantTeacherNames: participantTeacherNames(m, s.teachers), slotId: m.slotId, start: m.start, end: m.end, format: m.format, status: m.status, meetUrl: m.meetAccess && m.meetAccess.state !== 'confirmed' ? undefined : m.meetUrl, revision: m.revision
    } : { ...m, ...(actor.role === 'guardian' && m.meetAccess && m.meetAccess.state !== 'confirmed' ? { meetUrl: undefined } : {}), participantTeacherNames: participantTeacherNames(m, s.teachers) }),
    slots: actor.role === 'teacher' ? s.slots.filter(slot => slot.teacherId === actor.teacherId) : []
  };
}
