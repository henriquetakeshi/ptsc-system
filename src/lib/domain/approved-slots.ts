import type { Meeting, Slot } from './model';

/** A family-specific approval never opens that exception to other students. */
export function approvedRequestSlots(meetings: Meeting[], slots: Slot[]): Slot[] {
  return [...slots, ...meetings.filter(m => m.status === 'active' && m.onlineRequest?.status === 'approved' && m.start === m.onlineRequest.start && m.end === m.onlineRequest.end && !slots.some(s => s.id === m.slotId)).map(m => ({
    id: m.slotId, teacherId: m.teachingRule?.primaryTeacherId ?? m.teacherId, studentId: m.studentId, start: m.start, end: m.end, formats: [m.onlineRequest?.format ?? 'online'], enabled: true, ...(m.format === 'in_person' ? { inPersonCampus: m.venueCampus ?? m.campus } : {})
  }))];
}
