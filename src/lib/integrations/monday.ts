import 'server-only';
import { z } from 'zod';
import { DomainError, UncertainWriteError, type Meeting, type Repository, type Snapshot, type Student, type StudentSearchSnapshot } from '../domain/model';
import { dateKey, displayTime } from '../domain/time';
import { decodeRecord, encodeRecord } from './monday-record';
import { emailSchema, phoneSchema } from '../domain/validation';
import { availabilityScheduleSchema, AVAILABILITY_PERIODS, teacherAvailabilitySlots } from '../domain/teacher-availability';
import { approvedRequestSlots } from '../domain/approved-slots';
import { teachingSnapshot } from '../domain/co-teaching';
import { joinTeacherNames, participantTeacherNames } from '../domain/teacher-names';
import { StudentDirectoryCache } from './student-directory-cache';
const columns = z.record(z.string(), z.string().min(1));
export const mondayConfigSchema = z.object({
  ptscsBoard: z.string().min(1), teachersBoard: z.string().min(1), availabilityBoard: z.string().min(1),
  teacherGroup: z.string().min(1).optional(), teacherEmailAliases: z.array(z.string().min(1)).default([]),
  additionalTeachers: z.array(z.object({ id: z.string().regex(/^external:[a-z0-9-]+$/), name: z.string().min(1), email: emailSchema, phone: z.string().default(''), whatsappConsent: z.boolean().default(false) })).default([]),
  unassignedTeacherPolicy: z.enum(['error', 'no_slots']).default('error'),
  invalidGuardianEmailPolicy: z.enum(['error', 'unlinked']).default('error'),
  coTeachingRules: z.array(z.object({ key: z.string().min(1), boardId: z.string().min(1), groupId: z.string().min(1), date: z.iso.date(), primaryTeacherId: z.string().min(1), secondaryTeacherId: z.string().min(1), jointOnly: z.boolean().optional() }).refine(r => r.primaryTeacherId !== r.secondaryTeacherId)).max(20).default([]).refine(rules => new Set(rules.map(r => `${r.boardId}:${r.groupId}`)).size === rules.length),
  studentBoards: z.array(z.object({ id: z.string().min(1), campus: z.enum(['Park Way', 'IATE']), session: z.enum(['MWM', 'MWA', 'TTHM', 'TTHA']), student: columns.optional(), teacherBindings: columns.optional() })).min(1),
  groups: z.object({ MWM: z.string().min(1), MWA: z.string().min(1), TTHM: z.string().min(1), TTHA: z.string().min(1) }),
  cancelledGroupId: z.string().min(1).optional(),
  student: columns, teacher: columns, meeting: columns,
  meetingTypes: z.object({ time: z.enum(['text', 'hour']), session: z.enum(['text', 'dropdown']), format: z.enum(['text', 'dropdown']) }).default({ time: 'text', session: 'text', format: 'text' }),
  formatLabels: z.object({ in_person: z.string().min(1), online: z.string().min(1) }).default({ in_person: 'IN PERSON', online: 'ONLINE' }),
  availability: z.object({ teacherName: z.string().min(1), inPersonAvailability: z.string().min(1), inPersonObservations: z.string().min(1), onlineAvailability: z.string().min(1), onlineObservations: z.string().min(1), phone: z.string().min(1), email: z.string().min(1), approvedOnlineObservations: z.string().min(1).optional() }),
  availabilitySchedule: availabilityScheduleSchema,
  recordColumns: z.array(z.string().min(1)).min(1).max(64).refine(ids => new Set(ids).size === ids.length)
});
export type MondayConfig = z.infer<typeof mondayConfigSchema>;
type Item = { id: string; name: string; group?: { id: string }; column_values: { id: string; text: string | null; value: string | null; display_value?: string; linked_item_ids?: (string | number)[]; values?: { id: string; label: string }[] }[] };
export function cell(item: Item, key: string) {
  const c = item.column_values.find(c => c.id === key);
  if (!c) throw new DomainError('MONDAY_SCHEMA', 503);
  if (c.linked_item_ids) return c.linked_item_ids.map(String).join(',');
  if (c.display_value !== undefined) return c.display_value;
  if (c.value) {
    const v = JSON.parse(c.value) as string | null | { linkedPulseIds?: { linkedPulseId: number }[]; text?: string; email?: string; phone?: string };
    if (typeof v === 'string') return v;
    if (!v) return c.text ?? '';
    return v.linkedPulseIds?.map(p => String(p.linkedPulseId)).join(',') ?? v.email ?? v.phone ?? v.text ?? c.text ?? '';
  }
  return c.text ?? '';
}
function selectedSessions(item: Item, key: string) {
  const column = item.column_values.find(c => c.id === key);
  if (!column) throw new DomainError('MONDAY_SCHEMA', 503);
  // Dropdown JSON contains option IDs, not session names. Read the official labels instead.
  const labels = column.values ? column.values.map(option => option.label) : (column.text ?? '').split(',').map(label => label.trim()).filter(Boolean);
  if (!column.values && !column.text && column.value && (JSON.parse(column.value)?.ids?.length ?? 0) > 0) throw new DomainError('MONDAY_AVAILABILITY', 503);
  const selections = labels.map(label => {
    // Campus qualifies the teacher's location, not the student's academic session.
    const match = /^(MWM|MWA|TTHM|TTHA|FRIDAY MORNING|FRIDAY AFTERNOON)( IATE)?$/i.exec(label.trim());
    if (!match) throw new DomainError('MONDAY_AVAILABILITY', 503);
    const period = AVAILABILITY_PERIODS.find(period => period.toUpperCase() === match[1].toUpperCase())!;
    return { period, iate: Boolean(match[2]) };
  });
  if (new Set(selections.map(s => `${s.period}:${s.iate}`)).size !== selections.length) throw new DomainError('MONDAY_AVAILABILITY', 503);
  if (selections.some(s => s.iate && !['TTHM', 'TTHA'].includes(s.period))) throw new DomainError('MONDAY_AVAILABILITY', 503);
  return { parkWay: selections.filter(s => !s.iate).map(s => s.period), iate: selections.filter(s => s.iate).map(s => s.period) };
}
function required(map: Record<string, string>, keys: string[]) { for (const k of keys) if (!map[k]) throw new DomainError('MONDAY_SCHEMA', 503); }
export function canonicalTeacherPhone(value: string) {
  if (!value) return '';
  if (!/^[+\d\s().-]+$/.test(value) || value.length > 30) throw new DomainError('MONDAY_SCHEMA', 503);
  const digits = value.replace(/\D/g, '');
  if ((value.trim().startsWith('+') || digits.startsWith('55') && [12, 13].includes(digits.length)) && /^[1-9]\d{7,14}$/.test(digits)) return `+${digits}`;
  return phoneSchema.parse(value);
}
export class MondayClient {
  constructor(private token: string, private version: string) {}
  async query<T>(query: string, variables: Record<string, unknown>, mutation = false): Promise<T> {
    try {
      const r = await fetch('https://api.monday.com/v2', { method: 'POST', headers: { Authorization: this.token, 'API-Version': this.version, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(20000), cache: 'no-store' });
      if (!r.ok) throw new Error('Unavailable');
      const body = await r.json() as { data?: T; errors?: unknown[] };
      if (body.errors?.length || !body.data) throw new Error('GraphQL error');
      return body.data;
    } catch { throw mutation ? new UncertainWriteError() : new DomainError('MONDAY_UNAVAILABLE', 503); }
  }
  async items(board: string, columnIds?: string[], groupId?: string) {
    let cursor: string | null = null;
    const items: Item[] = [];
    do {
      const projection = columnIds ? [...new Set(columnIds.filter(id => id !== '$name' && id !== 'name'))] : undefined;
      const fields = `cursor items { id name group { id } column_values${projection ? '(ids:$columns)' : ''} { id text value ... on BoardRelationValue { linked_item_ids } ... on DropdownValue { values { id label } } ... on MirrorValue { display_value } } }`;
      const declaration = (projection ? ',$columns:[String!]' : '') + (groupId && !cursor ? ',$groups:[String!]' : ''), variables = { ...(projection ? { columns: projection } : {}), ...(groupId && !cursor ? { groups: [groupId] } : {}) };
      const page: { cursor: string | null; items: Item[] } = cursor
        ? (await this.query<{ next_items_page: { cursor: string | null; items: Item[] } }>(`query($cursor:String!${declaration}){next_items_page(limit:500,cursor:$cursor){${fields}}}`, { cursor, ...variables })).next_items_page
        : groupId
          ? (await this.query<{ boards: { groups: { items_page: { cursor: string | null; items: Item[] } }[] }[] }>(`query($ids:[ID!]!${declaration}){boards(ids:$ids){groups(ids:$groups){items_page(limit:500){${fields}}}}}`, { ids: [board], ...variables })).boards[0]?.groups[0]?.items_page
          : (await this.query<{ boards: { items_page: { cursor: string | null; items: Item[] } }[] }>(`query($ids:[ID!]!${declaration}){boards(ids:$ids){items_page(limit:500){${fields}}}}`, { ids: [board], ...variables })).boards[0]?.items_page;
      if (!page) throw new DomainError('MONDAY_SCHEMA', 503);
      items.push(...page.items); cursor = page.cursor;
    } while (cursor);
    return items;
  }
}
export class MondayApiRepository implements Repository {
  private searchDirectory = new StudentDirectoryCache();
  constructor(private client: MondayClient, private config: MondayConfig) {
    required(config.student, ['teacherId', 'guardianEmails']);
    for (const board of config.studentBoards) if (board.student) required(board.student, ['teacherId', 'guardianEmails']);
    required(config.teacher, ['email']);
    required(config.availability, ['teacherName', 'inPersonAvailability', 'inPersonObservations', 'onlineAvailability', 'onlineObservations', 'phone', 'email']);
    required(config.meeting, ['student', 'teacher', 'parent', 'session', 'date', 'time', 'format', 'phone', 'email', 'meetUrl']);
    if (config.meeting.timeText && Object.entries(config.meeting).some(([key, id]) => key !== 'timeText' && id === config.meeting.timeText)) throw new DomainError('MONDAY_SCHEMA', 503);
    if (config.recordColumns.some(id => Object.values(config.meeting).includes(id))) throw new DomainError('MONDAY_SCHEMA', 503);
    if (config.cancelledGroupId && Object.values(config.groups).includes(config.cancelledGroupId)) throw new DomainError('MONDAY_SCHEMA', 503);
  }
  private async teachers() {
    const c = this.config;
    const directoryColumns = [c.teacher.email, ...c.teacherEmailAliases, ...(c.teacher.whatsappConsent ? [c.teacher.whatsappConsent] : [])];
    const directory = await this.client.items(c.teachersBoard, directoryColumns, c.teacherGroup);
    const additions: Item[] = c.additionalTeachers.map(t => ({ id: t.id, name: t.name, column_values: [...new Set(directoryColumns)].map(id => ({ id, value: null, text: id === c.teacher.email ? t.email : id === c.teacher.whatsappConsent ? String(t.whatsappConsent) : '' })) }));
    if (additions.some(t => directory.some(d => d.id === t.id || emailSchema.parse(cell(d, c.teacher.email)) === cell(t, c.teacher.email)))) throw new DomainError('MONDAY_SCHEMA', 503);
    return [...directory, ...additions];
  }
  private students(pages: { board: MondayConfig['studentBoards'][number]; items: Item[] }[], includeGuardians = true): Student[] {
    const c = this.config;
    return pages.flatMap(({ board, items }) => items.map(i => {
      // Same canonical Main Teacher mapping for search and commits; never use assistants as fallback.
      const map = board.student ?? c.student, source = cell(i, map.teacherId);
      const rule = c.coTeachingRules.find(r => r.boardId === board.id && r.groupId === i.group?.id);
      if (rule && (board.campus !== 'Park Way' || board.session !== 'MWA')) throw new DomainError('TEACHING_ASSIGNMENT', 503);
      const teacherId = rule?.primaryTeacherId ?? ((board.teacherBindings ? Object.hasOwn(board.teacherBindings, source) ? board.teacherBindings[source] : '' : source) || '');
      if (!teacherId && c.unassignedTeacherPolicy === 'error') throw new DomainError('MONDAY_TEACHER_MAPPING', 503);
      const sourceEmails = includeGuardians ? cell(i, map.guardianEmails).split(/[,;\n]/).map(e => e.trim()).filter(Boolean) : [];
      const parsedEmails = z.array(emailSchema).safeParse(sourceEmails);
      if (!parsedEmails.success && c.invalidGuardianEmailPolicy === 'error') throw new DomainError('MONDAY_GUARDIAN_EMAIL', 503);
      return { id: i.id, name: i.name, session: board.session, campus: board.campus, teacherId, guardianEmails: parsedEmails.success ? parsedEmails.data : [], ...(rule ? { teachingRule: { key: rule.key, date: rule.date, primaryTeacherId: rule.primaryTeacherId, secondaryTeacherId: rule.secondaryTeacherId, ...(rule.jointOnly !== undefined ? { jointOnly: rule.jointOnly } : {}) } } : {}) };
    }));
  }
  async searchSnapshot(): Promise<StudentSearchSnapshot> {
    const c = this.config;
    const [directory, meetings] = await Promise.all([
      this.searchDirectory.get(async () => {
        const [pages, teachers] = await Promise.all([
          Promise.all(c.studentBoards.map(async board => ({ board, items: await this.client.items(board.id, [(board.student ?? c.student).teacherId]) }))),
          this.teachers()
        ]);
        const students = this.students(pages, false);
        if (students.some(s => s.teacherId && !teachers.some(t => t.id === s.teacherId)) || new Set(students.map(s => s.id)).size !== students.length || new Set(teachers.map(t => t.id)).size !== teachers.length) throw new DomainError('MONDAY_SCHEMA', 503);
        return { students, teachers: teachers.map(t => ({ id: t.id, name: t.name })) };
      }),
      // Booking ownership is always fresh, outside the academic cache, and never returned to the browser.
      this.client.items(c.ptscsBoard, c.recordColumns)
    ]);
    return { ...directory, meetings: meetings.map(item => {
      const meeting = decodeRecord(c.recordColumns.map(id => cell(item, id)));
      return { studentId: meeting.studentId, status: meeting.status, ownerEmail: meeting.ownerEmail };
    }) };
  }
  async snapshot(): Promise<Snapshot> {
    const c = this.config;
    const [studentPages, teachers, availability, meetings] = await Promise.all([
      Promise.all(c.studentBoards.map(async board => ({ board, items: await this.client.items(board.id, Object.values(board.student ?? c.student)) }))),
      this.teachers(), this.client.items(c.availabilityBoard, Object.values(c.availability)), this.client.items(c.ptscsBoard, [...c.recordColumns, c.meeting.phone])
    ]);
    try {
      const students = this.students(studentPages);
      const availabilityRows = this.availabilityRows(teachers, availability);
      const mappedTeachers = teachers.map(i => ({ id: i.id, name: i.name, email: emailSchema.parse(cell(i, c.teacher.email)), phone: availabilityRows.find(row => row.teacherId === i.id)?.phone ?? '', whatsappConsent: c.teacher.whatsappConsent ? cell(i, c.teacher.whatsappConsent) === 'true' : false }));
      const mappedMeetings = meetings.map(i => {
        const raw = decodeRecord(c.recordColumns.map(id => cell(i, id)));
        const phone = cell(i, c.meeting.phone);
        // The visible PTSC Phone column is authoritative. Never restore an old serialized number.
        return { ...raw, id: i.id, contact: { ...raw.contact, phone: phone ? phoneSchema.parse(phone) : '' } };
      });
      if (students.some(s => s.teacherId && !mappedTeachers.some(t => t.id === s.teacherId))) throw new Error('Teacher link missing');
      if (new Set(students.map(s => s.id)).size !== students.length || new Set(mappedTeachers.map(t => t.id)).size !== mappedTeachers.length) throw new Error('Ambiguous identities');
      return teachingSnapshot({ students, teachers: mappedTeachers, slots: approvedRequestSlots(mappedMeetings, teacherAvailabilitySlots(availabilityRows, c.availabilitySchedule)), meetings: mappedMeetings, unavailableDates: structuredClone(c.availabilitySchedule.unavailableDates) });
    } catch (error) { if (error instanceof DomainError) throw error; throw new DomainError('MONDAY_SCHEMA', 503); }
  }
  async slots() {
    const [teachers, availability] = await Promise.all([this.teachers(), this.client.items(this.config.availabilityBoard, Object.values(this.config.availability))]);
    return teacherAvailabilitySlots(this.availabilityRows(teachers, availability), this.config.availabilitySchedule);
  }
  private availabilityRows(teachers: Item[], availability: Item[]) {
    try {
      const c = this.config.availability;
      const canonical = teachers.map(t => ({ id: t.id, emails: [this.config.teacher.email, ...this.config.teacherEmailAliases].map(key => cell(t, key)).filter(Boolean).map(value => emailSchema.parse(value)) }));
      const schedule = this.config.availabilitySchedule;
      if ([...schedule.campusWindows.map(w => w.teacherId), ...schedule.unavailableDates.map(w => w.teacherId), ...schedule.parkWayOnlyTeacherIds].some(id => !canonical.some(t => t.id === id))) throw new DomainError('MONDAY_TEACHER_MAPPING', 503);
      const rows = availability.map(item => {
        const email = emailSchema.parse(cell(item, c.email)), matches = canonical.filter(t => t.emails.includes(email));
        if (matches.length !== 1) throw new DomainError('MONDAY_AVAILABILITY', 503);
        // Email resolves the canonical identity; only the notification phone comes from this form.
        const name = c.teacherName === '$name' || c.teacherName === 'name' ? item.name : cell(item, c.teacherName);
        if (!name.trim()) throw new DomainError('MONDAY_AVAILABILITY', 503);
        const inPerson = selectedSessions(item, c.inPersonAvailability), online = selectedSessions(item, c.onlineAvailability);
        return { teacherId: matches[0].id, phone: canonicalTeacherPhone(cell(item, c.phone)), inPersonSessions: inPerson.parkWay, inPersonIateSessions: inPerson.iate, inPersonObservations: cell(item, c.inPersonObservations), onlineSessions: online.parkWay, onlineIateSessions: online.iate, onlineObservations: cell(item, c.onlineObservations), approvedOnlineObservations: c.approvedOnlineObservations ? cell(item, c.approvedOnlineObservations) : '' };
      });
      return rows;
    } catch (error) { if (error instanceof DomainError) throw error; throw new DomainError('MONDAY_AVAILABILITY', 503); }
  }
  async save(meeting: Meeting, isNew: boolean) {
    const c = this.config, map = c.meeting;
    if (meeting.meetUrl !== undefined && !/^https:\/\/meet\.google\.com\/[a-z-]+$/.test(meeting.meetUrl)) throw new DomainError('MONDAY_SCHEMA', 503);
    // Names/session are loaded from Monday; never accept these display values from the browser.
    const [studentBoard, teachers] = await Promise.all([
      Promise.all(c.studentBoards.map(async board => ({ board, items: await this.client.items(board.id, [board.student?.teacherId ?? c.student.teacherId]) }))),
      this.teachers()
    ]);
    const found = studentBoard.flatMap(p => p.items.map(item => ({ ...p.board, item }))).find(row => row.item.id === meeting.studentId);
    if (!found) throw new DomainError('MONDAY_SCHEMA', 503);
    if (meeting.campus && meeting.campus !== found.campus && meeting.status !== 'cancelled') throw new DomainError('STALE', 409);
    meeting = { ...meeting, campus: meeting.campus ?? found.campus };
    const recordValues = encodeRecord(meeting, c.recordColumns);
    const teacher = teachers.find(t => t.id === meeting.teacherId);
    if (!teacher) throw new DomainError('MONDAY_SCHEMA', 503);
    const time = displayTime(meeting.start), [hour, minute] = time.split(':').map(Number);
    // This visible link is an output of the confirmed Calendar state, never a manually supplied source.
    const meetUrl = meeting.status === 'active' && meeting.format === 'online' && meeting.calendarState === 'sent' ? meeting.meetUrl : undefined;
    const values = {
      ...(['$name', 'name'].includes(map.student) ? {} : { [map.student]: found.item.name }), [map.teacher]: joinTeacherNames(participantTeacherNames(meeting, teachers)),
      [map.parent]: meeting.contact.name, [map.session]: c.meetingTypes.session === 'dropdown' ? { labels: [found.session] } : found.session,
      [map.date]: { date: dateKey(meeting.start) }, [map.time]: c.meetingTypes.time === 'hour' ? { hour, minute } : time,
      [map.format]: c.meetingTypes.format === 'dropdown' ? { labels: [c.formatLabels[meeting.format]] } : meeting.format,
      [map.phone]: meeting.contact.phone ? { phone: meeting.contact.phone, countryShortName: 'BR' } : null, [map.email]: { email: meeting.contact.email, text: meeting.contact.email },
      [map.meetUrl]: meetUrl ? { url: meetUrl, text: 'Google Meet' } : null,
      ...(map.timeText ? { [map.timeText]: `${time} – ${displayTime(meeting.end)}` } : {}),
      ...recordValues
    };
    if (isNew) {
      const data = await this.client.query<{ create_item: { id: string } }>('mutation($board:ID!,$group:String!,$name:String!,$values:JSON!){create_item(board_id:$board,group_id:$group,item_name:$name,column_values:$values){id}}', { board: c.ptscsBoard, group: c.groups[found.session], name: found.item.name, values: JSON.stringify(values) }, true);
      if (!data.create_item?.id) throw new UncertainWriteError();
      return { ...meeting, id: data.create_item.id };
    }
    // Keep cancelled records readable for audit, retries and reconciliation, outside active session groups.
    const data = await this.client.query<{ change_multiple_column_values: { id: string; group?: { id: string } } }>(`mutation($board:ID!,$item:ID!,$values:JSON!){change_multiple_column_values(board_id:$board,item_id:$item,column_values:$values){id${c.cancelledGroupId ? ' group{id}' : ''}}}`, { board: c.ptscsBoard, item: meeting.id, values: JSON.stringify(values) }, true);
    if (data.change_multiple_column_values?.id !== meeting.id) throw new UncertainWriteError();
    if (c.cancelledGroupId) {
      const target = meeting.status === 'cancelled' ? c.cancelledGroupId : c.groups[found.session];
      if (!data.change_multiple_column_values.group?.id) throw new UncertainWriteError();
      if (data.change_multiple_column_values.group.id !== target) {
        const moved = await this.client.query<{ move_item_to_group: { id: string; group: { id: string } } }>('mutation($item:ID!,$group:String!){move_item_to_group(item_id:$item,group_id:$group){id group{id}}}', { item: meeting.id, group: target }, true);
        if (moved.move_item_to_group?.id !== meeting.id || moved.move_item_to_group.group?.id !== target) throw new UncertainWriteError();
      }
    }
    return structuredClone(meeting);
  }
}
