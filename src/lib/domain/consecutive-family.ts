import type { Meeting, Slot } from './model';

export function adjacentIntervals(a: Pick<Slot, 'start' | 'end'>, b: Pick<Slot, 'start' | 'end'>) {
  return +new Date(a.end) === +new Date(b.start) || +new Date(b.end) === +new Date(a.start);
}

/** A school-authorized pair waives only the break, for the same verified booking owner. */
export function consecutiveFamilyMeetings(a: Meeting, b: Meeting, slots: Slot[]) {
  if (!a.ownerEmail || a.ownerEmail !== b.ownerEmail || a.studentId === b.studentId || a.teacherId !== b.teacherId || a.format !== 'in_person' || b.format !== 'in_person' || !adjacentIntervals(a, b)) return false;
  const source = (m: Meeting) => slots.find(s => s.enabled && s.id === m.slotId && s.teacherId === m.teacherId && s.start === m.start && s.end === m.end && s.formats.length === 1 && s.formats[0] === 'in_person' && s.inPersonCampus === 'Park Way');
  const first = source(a), second = source(b);
  return !!first?.consecutiveFamilyKey && first.consecutiveFamilyKey === second?.consecutiveFamilyKey;
}
