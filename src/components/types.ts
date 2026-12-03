import type { Actor, Contact, Delivery, Meeting, Slot, Student } from '@/lib/domain/model';
export type StudentView = Omit<Student, 'guardianEmails'> & { teacherName?: string };
export type MeetingView = Pick<Meeting, 'id' | 'studentId' | 'campus' | 'venueCampus' | 'teacherId' | 'participantTeacherIds' | 'slotId' | 'start' | 'end' | 'format' | 'status' | 'meetUrl' | 'revision'> & {
  participantTeacherNames?: string[];
  contact?: Contact; reason?: string; calendarState?: Meeting['calendarState']; meetAccess?: Meeting['meetAccess']; deliveries?: Delivery[]; canManage: boolean;
  onlineRequest?: Pick<NonNullable<Meeting['onlineRequest']>, 'id' | 'status' | 'start' | 'end' | 'format' | 'venueCampus' | 'reason' | 'requestedAt' | 'reviewedAt' | 'decisionReason' | 'contact'>;
};
export interface Bootstrap { actor: Pick<Actor, 'email' | 'role' | 'teacherId'> & { expires: number } | null; demo: boolean; students?: StudentView[]; teachers?: { id: string; name: string }[]; meetings?: MeetingView[]; slots?: Slot[]; serverNow?: string; writesEnabled?: boolean; whatsappPending?: boolean; unassignedStudents?: number }
export class ApiError extends Error { constructor(public code: string, public retryAfter?: number) { super(code); } }
export async function api<T>(path: string, data?: unknown, options?: { signal?: AbortSignal }): Promise<T> {
  const r = await fetch(path, { ...(data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}), cache: 'no-store', signal: options?.signal });
  const result = await r.json(); if (!r.ok) throw new ApiError(result.error ?? 'SERVICE_UNAVAILABLE', typeof result.retryAfter === 'number' ? result.retryAfter : undefined); return result as T;
}
