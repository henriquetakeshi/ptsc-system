export type Role = 'guardian' | 'teacher' | 'admin';
export type Format = 'in_person' | 'online';
export type Session = 'MWM' | 'MWA' | 'TTHM' | 'TTHA';
export type Campus = 'Park Way' | 'IATE';
export type Action = 'book' | 'reschedule' | 'format' | 'cancel';
export type DeliveryState = 'pending' | 'sent' | 'demo' | 'failed' | 'uncertain' | 'superseded';
export interface Actor { email: string; role: Role; teacherId?: string; sessionId: string }
export interface TeachingRule { key: string; date: string; primaryTeacherId: string; secondaryTeacherId: string; jointOnly?: boolean }
export interface Student { id: string; name: string; session: Session; campus: Campus; teacherId: string; guardianEmails: string[]; teachingRule?: TeachingRule }
export interface Teacher { id: string; name: string; email: string; phone: string; whatsappConsent: boolean }
export interface Slot { id: string; teacherId: string; start: string; end: string; formats: Format[]; enabled: boolean; inPersonCampus?: Campus; studentId?: string; participantTeacherIds?: string[]; participantTeacherNames?: string[]; consecutiveFamilyKey?: string }
export interface OnlineRequestAudit { operationId: string; fingerprint: string; action: 'submit' | 'approve' | 'reject' | 'withdraw'; actor: string; at: string; reason: string; start: string; end: string }
export interface OnlineRequest {
  id: string; status: 'pending' | 'approved' | 'rejected' | 'withdrawn'; start: string; end: string;
  format?: Format; venueCampus?: Campus;
  reason: string; requestedBy: string; requestedAt: string; reviewedBy?: string; reviewedAt?: string;
  decisionReason?: string; audit: OnlineRequestAudit[];
  contact?: Contact;
}
export interface Contact { name: string; email: string; phone: string; whatsappConsent: boolean }
export interface AuditEntry { operationId: string; fingerprint: string; action: Action; actor: string; actorRole?: Role; at: string; previous?: { slotId: string; format: Format; status: string; start?: string; end?: string; campus?: Campus; venueCampus?: Campus; teachingRule?: TeachingRule } }
export interface Delivery { id: string; channel: 'email' | 'whatsapp'; recipient: 'guardian' | 'teacher' | 'admin'; language: 'pt' | 'en'; to: string; text: string; state: DeliveryState; providerMessageId?: string; teacherId?: string; subject?: string; templateId?: string; assignmentKey?: string; templateVariables?: Record<string, string>; queueItemId?: string }
export interface MeetAccess { state: 'confirmed' | 'pending' | 'failed'; code?: string; spaceName?: string; checkedAt?: string; accessType?: string; entryPointAccess?: string }
export interface MeetAccessResult { status: 'already_open' | 'would_update' | 'updated' | 'failed' | 'skipped'; code?: string; spaceName?: string; before?: { accessType?: string; entryPointAccess?: string }; after?: { accessType?: string; entryPointAccess?: string }; linkPreserved: boolean; checkedAt: string }
export interface Meeting {
  id: string; studentId: string; teacherId: string; slotId: string;
  campus?: Campus;
  venueCampus?: Campus;
  ownerEmail: string; contact: Contact; start: string; end: string;
  format: Format; status: 'active' | 'cancelled' | 'requested' | 'rejected'; reason?: string;
  onlineRequest?: OnlineRequest;
  eventId?: string; meetUrl?: string; calendarState: Exclude<DeliveryState, 'superseded'> | 'not_needed';
  meetAccess?: MeetAccess;
  deliveries: Delivery[]; history: AuditEntry[]; revision: number; integrationOperationId?: string;
  teachingRule?: TeachingRule; participantTeacherIds?: string[]; calendarParticipantKey?: string; participationKey?: string;
}
export interface Snapshot { students: Student[]; teachers: Teacher[]; slots: Slot[]; meetings: Meeting[]; unavailableDates?: { teacherId: string; date: string }[] }
export interface StudentDirectory { students: Student[]; teachers: Pick<Teacher, 'id' | 'name'>[] }
export interface StudentSearchSnapshot extends StudentDirectory { meetings: Pick<Meeting, 'studentId' | 'status' | 'ownerEmail'>[] }
export interface MondayRepository { snapshot(): Promise<Snapshot>; searchSnapshot?(): Promise<StudentSearchSnapshot> }
export interface AvailabilityRepository { slots(): Promise<Slot[]> }
export interface PtcsRepository { save(meeting: Meeting, isNew: boolean): Promise<Meeting> }
export type Repository = MondayRepository & AvailabilityRepository & PtcsRepository;
export interface CalendarService { sync(meeting: Meeting, student: Student, teacher: Teacher, additionalTeachers?: Teacher[]): Promise<{ eventId?: string; meetUrl?: string; state: Meeting['calendarState']; meetAccess?: MeetAccess }>; access?(meeting: Meeting, dryRun: boolean): Promise<MeetAccessResult> }
export interface MessageService { send(message: Delivery): Promise<DeliveryState | { state: DeliveryState; providerMessageId: string } | { state: 'pending'; queueItemId: string }>; supersede?(message: Delivery): Promise<boolean>; otp(email: string, code: string, challengeId?: string, language?: 'pt' | 'en'): Promise<void> }
export interface ReservationLockProvider { run<T>(keys: string[], work: () => Promise<T>): Promise<T> }
export interface Clock { now(): Date }
export class DomainError extends Error { constructor(public code: string, public status = 400, public retryAfter?: number) { super(code); } }
export class UncertainWriteError extends DomainError { constructor() { super('WRITE_UNCERTAIN', 503); } }
