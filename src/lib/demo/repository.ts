import type { Meeting, Repository, Snapshot } from '../domain/model';
import { PTSC_CAMPAIGN_DATES } from '../domain/campaign';
import { AVAILABILITY_PERIODS, teacherAvailabilitySlots } from '../domain/teacher-availability';
import { dateKey } from '../domain/time';
import { approvedRequestSlots } from '../domain/approved-slots';
import { teachingSnapshot } from '../domain/co-teaching';
export function demoFixture(): Snapshot {
  // Fictional people and offers, using the school's confirmed campaign dates, including Friday.
  const days = PTSC_CAMPAIGN_DATES;
  const teachers = [
    { id: 'demo-t1', name: 'Clara Example', email: 'teacher.clara@example.test', phone: '+5561998765432', whatsappConsent: true },
    { id: 'demo-t2', name: 'Oliver Example', email: 'teacher.oliver@example.test', phone: '+5561997654321', whatsappConsent: true }
  ];
  const students = [
    { id: 'demo-s1', name: 'Ana Clara Exemplo', session: 'MWM' as const, campus: 'Park Way' as const, teacherId: 'demo-t1', guardianEmails: ['familia@example.test'] },
    { id: 'demo-s2', name: 'Pedro Exemplo', session: 'TTHA' as const, campus: 'Park Way' as const, teacherId: 'demo-t2', guardianEmails: ['familia@example.test'] },
    { id: 'demo-s3', name: 'Lucas Exemplo', session: 'MWA' as const, campus: 'Park Way' as const, teacherId: 'demo-t1', guardianEmails: ['outra@example.test'], teachingRule: { key: 'demo-wc-cathy', date: '2026-12-04', primaryTeacherId: 'demo-t1', secondaryTeacherId: 'demo-t2', jointOnly: true } },
    { id: 'demo-s4', name: 'Ana Clara Exemplo', session: 'TTHM' as const, campus: 'Park Way' as const, teacherId: 'demo-t2', guardianEmails: ['homonimo@example.test'] },
    { id: 'demo-s5', name: 'Sofia Exemplo', session: 'TTHM' as const, campus: 'Park Way' as const, teacherId: 'demo-t2', guardianEmails: ['semreuniao@example.test'] },
    { id: 'demo-iate-student', name: 'Ana Clara Exemplo', session: 'TTHM' as const, campus: 'IATE' as const, teacherId: 'demo-t2', guardianEmails: ['familia@example.test'] }
  ];
  const slots = teachers.flatMap((t, ti) => days.flatMap((day, di) => teacherAvailabilitySlots([
    { teacherId: t.id, inPersonSessions: [...AVAILABILITY_PERIODS], onlineSessions: [...AVAILABILITY_PERIODS], inPersonObservations: '', onlineObservations: '' }
  ], { dates: [day] }).map((slot, i) => ({
    ...slot, id: `demo-slot-${ti}-${di}-${i}`,
    formats: i === 1 || i === 4 ? ['online' as const] : i === 2 ? ['in_person' as const] : ['online' as const, 'in_person' as const]
  })).filter(slot => dateKey(slot.start) === day)));
  slots.push(...teacherAvailabilitySlots([{ teacherId: 'demo-t2', inPersonSessions: [], inPersonIateSessions: ['TTHA'], inPersonObservations: '', onlineSessions: [], onlineIateSessions: ['TTHA'], onlineObservations: '' }], { dates: [...days], campusWindows: ['2026-12-01', '2026-12-03'].map(date => ({ teacherId: 'demo-t2', campus: 'IATE' as const, period: 'TTHA' as const, date, startMinutes: 840, endMinutes: 960 })) }));
  const meeting = (id: string, studentIndex: number, slotId: string, email: string): Meeting => {
    const st = students[studentIndex], slot = slots.find(s => s.id === slotId)!;
    return { id, studentId: st.id, teacherId: st.teacherId, slotId, ownerEmail: email, contact: { name: 'Marina de Exemplo', email, phone: '+5561991234567', whatsappConsent: true }, start: slot.start, end: slot.end, format: 'in_person', status: 'active', revision: 1, calendarState: 'not_needed', deliveries: [], history: [] };
  };
  return { students, teachers, slots, meetings: [meeting('demo-m1', 0, 'demo-slot-0-2-6', 'familia@example.test'), meeting('demo-m2', 2, 'demo-slot-0-2-7', 'outra@example.test'), meeting('demo-m3', 3, 'demo-slot-1-3-6', 'homonimo@example.test')] };
}
export class DemoRepository implements Repository {
  private data: Snapshot;
  constructor() { this.data = demoFixture(); }
  async snapshot() { const data = structuredClone(this.data); data.slots = approvedRequestSlots(data.meetings, data.slots); return teachingSnapshot(data); }
  async slots() { return (await this.snapshot()).slots; }
  async save(m: Meeting, isNew: boolean) {
    const i = this.data.meetings.findIndex(row => row.id === m.id);
    if (isNew) this.data.meetings.push(structuredClone(m));
    else if (i >= 0) this.data.meetings[i] = structuredClone(m);
    else throw new Error('Missing meeting');
    return structuredClone(m);
  }
}
