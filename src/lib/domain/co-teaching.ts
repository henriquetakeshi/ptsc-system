import { DomainError, type Format, type Meeting, type Slot, type Snapshot, type Student, type TeachingRule } from './model';
import { conflictsWithBreak, dateKey } from './time';
import { assertTeacherAttendance, canUseSlot } from './campus';
import { consecutiveFamilyMeetings } from './consecutive-family';

export const teacherResources = (student: Student) => [...new Set([student.teacherId, ...student.teachingRule ? [student.teachingRule.primaryTeacherId, student.teachingRule.secondaryTeacherId] : []])];
export const teacherLocks = (student: Student) => teacherResources(student).map(id => `teacher:${id}`);
export const participantKey = (m: Meeting) => [...m.participantTeacherIds ?? [m.teacherId]].sort().join('|');
const sameInterval = (a: Pick<Slot, 'start' | 'end'>, b: Pick<Slot, 'start' | 'end'>) => +new Date(a.start) === +new Date(b.start) && +new Date(a.end) === +new Date(b.end);
function applies(rule: TeachingRule | undefined, interval: Pick<Slot, 'start' | 'end'>): rule is TeachingRule {
  return !!rule && dateKey(interval.start) === rule.date && dateKey(interval.end) === rule.date;
}
export function isTeachingPeer(a: Meeting, b: Meeting) {
  return a.id !== b.id && a.status === 'active' && b.status === 'active' && !!a.teachingRule && a.teachingRule.key === b.teachingRule?.key && a.teachingRule.date === b.teachingRule.date && sameInterval(a, b);
}
/** Legacy split records remain readable; joint-only appointments always occupy both teachers. */
export function teachingSnapshot(snapshot: Snapshot): Snapshot {
  return { ...snapshot, meetings: snapshot.meetings.map(m => {
    if (m.status !== 'active' || !applies(m.teachingRule, m)) return m;
    const rule = m.teachingRule;
    if (![rule.primaryTeacherId, rule.secondaryTeacherId].includes(m.teacherId)) throw new DomainError('TEACHING_ASSIGNMENT', 503);
    const peers = snapshot.meetings.filter(other => isTeachingPeer(m, other));
    if (rule.jointOnly && peers.length || peers.length > 1 || peers.some(p => p.teacherId === m.teacherId)) throw new DomainError('TEACHING_ASSIGNMENT', 503);
    return { ...m, participantTeacherIds: peers.length ? [m.teacherId] : [rule.primaryTeacherId, rule.secondaryTeacherId] };
  }) };
}
export function allocation(student: Student, slot: Slot, format: Format, snapshot: Snapshot, currentId?: string, approved = false) {
  assertTeacherAttendance(snapshot, teacherResources(student), slot.start);
  if (!canUseSlot(student, slot, format)) throw new DomainError('UNAVAILABLE', 409);
  const rule = student.teachingRule;
  const base = { teacherId: student.teacherId, participantTeacherIds: [student.teacherId], teachingRule: undefined as TeachingRule | undefined };
  if (!applies(rule, slot)) return base;
  if (student.campus !== 'Park Way' || student.session !== 'MWA' || student.teacherId !== rule.primaryTeacherId) throw new DomainError('TEACHING_ASSIGNMENT', 503);
  if (![rule.primaryTeacherId, rule.secondaryTeacherId].every(id => snapshot.teachers.some(t => t.id === id))) throw new DomainError('TEACHING_ASSIGNMENT', 503);
  // An approved online exception explicitly confirms both teachers; normal offers require both source journeys.
  if (!approved && ![rule.primaryTeacherId, rule.secondaryTeacherId].every(id => snapshot.slots.some(s => s.teacherId === id && s.enabled && canUseSlot(student, s, format) && (!s.studentId || s.studentId === student.id) && s.formats.includes(format) && sameInterval(s, slot)))) throw new DomainError('UNAVAILABLE', 409);
  const peers = snapshot.meetings.filter(m => m.id !== currentId && m.status === 'active' && m.teachingRule?.key === rule.key && m.teachingRule.date === rule.date && sameInterval(m, slot));
  if (rule.jointOnly && peers.length || peers.some(p => p.teachingRule?.jointOnly) || peers.length > 1) throw new DomainError('CONFLICT', 409);
  const teacherId = peers.length ? peers[0].teacherId === rule.primaryTeacherId ? rule.secondaryTeacherId : rule.primaryTeacherId : rule.primaryTeacherId;
  return { teacherId, teachingRule: rule, participantTeacherIds: peers.length ? [teacherId] : [rule.primaryTeacherId, rule.secondaryTeacherId] };
}
export function afterTeachingChange(snapshot: Snapshot, candidate: Meeting) {
  const before = teachingSnapshot(snapshot), next = teachingSnapshot({ ...snapshot, meetings: [...snapshot.meetings.filter(m => m.id !== candidate.id), candidate] });
  const changed = new Set([candidate.id, ...next.meetings.filter(m => participantKey(m) !== participantKey(before.meetings.find(old => old.id === m.id) ?? m)).map(m => m.id)]);
  const active = next.meetings.filter(m => m.status === 'active');
  for (let i = 0; i < active.length; i++) for (let j = i + 1; j < active.length; j++) {
    const a = active[i], b = active[j];
    if ((changed.has(a.id) || changed.has(b.id)) && conflictsWithBreak(a, b) && !consecutiveFamilyMeetings(a, b, snapshot.slots) && (a.participantTeacherIds ?? [a.teacherId]).some(id => (b.participantTeacherIds ?? [b.teacherId]).includes(id))) throw new DomainError('CONFLICT', 409);
  }
  return next;
}
export function previewAllocation(student: Student, slot: Slot, format: Format, snapshot: Snapshot, currentId?: string, ownerEmail?: string) {
  const assignment = allocation(student, slot, format, snapshot, currentId);
  const current = snapshot.meetings.find(m => m.id === currentId);
  const candidate = { ...current, id: currentId ?? '__candidate__', studentId: student.id, slotId: slot.id, ownerEmail: current?.ownerEmail ?? ownerEmail, format, start: slot.start, end: slot.end, status: 'active', ...assignment } as Meeting;
  const next = afterTeachingChange(snapshot, candidate);
  return next.meetings.find(m => m.id === candidate.id)!;
}
