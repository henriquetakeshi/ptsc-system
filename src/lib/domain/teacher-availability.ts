import { z } from 'zod';
import { DomainError, type Campus, type Format, type Slot } from './model';
import { parts } from './time';
import { AFTERNOON_START_MINUTES, MEETING_BREAK_MINUTES, MEETING_MINUTES, MORNING_START_MINUTES, SLOT_STEP_MINUTES } from './scheduling-policy';

export const AVAILABILITY_PERIODS = ['MWM', 'MWA', 'TTHM', 'TTHA', 'Friday Morning', 'Friday Afternoon'] as const;
export type AvailabilityPeriod = typeof AVAILABILITY_PERIODS[number];
const periods: Record<AvailabilityPeriod, { weekdays: number[]; start: number; end: number }> = {
  MWM: { weekdays: [1, 3], start: MORNING_START_MINUTES, end: 720 },
  MWA: { weekdays: [1, 3], start: AFTERNOON_START_MINUTES, end: 1080 },
  TTHM: { weekdays: [2, 4], start: MORNING_START_MINUTES, end: 720 },
  TTHA: { weekdays: [2, 4], start: AFTERNOON_START_MINUTES, end: 1080 },
  'Friday Morning': { weekdays: [5], start: MORNING_START_MINUTES, end: 720 },
  'Friday Afternoon': { weekdays: [5], start: AFTERNOON_START_MINUTES, end: 1080 }
};
const campusWindow = z.object({ teacherId: z.string().min(1), campus: z.literal('IATE'), period: z.enum(['TTHM', 'TTHA']), date: z.iso.date(), startMinutes: z.number().int().min(0).max(1439), endMinutes: z.number().int().min(1).max(1440) }).refine(w => w.endMinutes - w.startMinutes >= MEETING_MINUTES && [2, 4].includes(new Date(`${w.date}T12:00:00Z`).getUTCDay()) && (w.period === 'TTHM' ? w.startMinutes >= 480 && w.endMinutes <= 630 : w.startMinutes >= 840 && w.endMinutes <= 990));
export const availabilityScheduleSchema = z.object({
  dates: z.array(z.iso.date()).max(366).refine(dates => new Set(dates).size === dates.length),
  slotMinutes: z.literal(MEETING_MINUTES).default(MEETING_MINUTES),
  gapMinutes: z.literal(MEETING_BREAK_MINUTES).default(MEETING_BREAK_MINUTES),
  campusWindows: z.array(campusWindow).max(1000).default([]),
  additionalInPersonSlots: z.array(z.object({ teacherId: z.string().min(1), date: z.iso.date(), startMinutes: z.number().int().min(0).max(1439), endMinutes: z.number().int().min(1).max(1440), campus: z.literal('Park Way'), consecutiveFamilyKey: z.string().min(1).max(100).optional() }).strict().refine(s => s.endMinutes - s.startMinutes === MEETING_MINUTES)).max(50).optional(),
  parkWayOnlyTeacherIds: z.array(z.string().min(1)).max(100).refine(ids => new Set(ids).size === ids.length).default([]),
  unavailableDates: z.array(z.object({ teacherId: z.string().min(1), date: z.iso.date() })).max(1000).default([])
}).refine(s => s.campusWindows.every(w => s.dates.includes(w.date)) && (s.additionalInPersonSlots ?? []).every(w => s.dates.includes(w.date)) && new Set((s.additionalInPersonSlots ?? []).map(w => `${w.teacherId}:${w.date}:${w.startMinutes}:${w.endMinutes}`)).size === (s.additionalInPersonSlots ?? []).length && s.unavailableDates.every(w => s.dates.includes(w.date)) && new Set(s.campusWindows.map(w => `${w.teacherId}:${w.period}:${w.date}`)).size === s.campusWindows.length && new Set(s.unavailableDates.map(w => `${w.teacherId}:${w.date}`)).size === s.unavailableDates.length);
export type AvailabilitySchedule = z.input<typeof availabilityScheduleSchema>;
export interface TeacherAvailability {
  teacherId: string;
  inPersonSessions: AvailabilityPeriod[];
  inPersonObservations: string;
  inPersonIateSessions?: AvailabilityPeriod[];
  onlineSessions: AvailabilityPeriod[];
  onlineObservations: string;
  onlineIateSessions?: AvailabilityPeriod[];
  approvedOnlineObservations?: string;
}
type Range = { start: number; end: number };
function invalid(): never { throw new DomainError('MONDAY_AVAILABILITY', 503); }

/** The entire observation must be understood: never discard unparsed restrictions. */
function observationRanges(sessions: AvailabilityPeriod[], observation: string, format: Format, iateSessions: AvailabilityPeriod[] = []) {
  if (new Set(sessions).size !== sessions.length || sessions.some(s => !AVAILABILITY_PERIODS.includes(s))) invalid();
  const overrides = new Map<AvailabilityPeriod, Range>();
  if (observation.trim()) {
    for (const clause of observation.trim().split(/(?:[;\n\r]+\s*|\s+(?=(?:MWM|MWA|TTHM|TTHA|Friday Morning|Friday Afternoon|Friday All Day)\s*\())/i)) {
      const match = /^(MWM|MWA|TTHM|TTHA|Friday Morning|Friday Afternoon|Friday All Day)\s*\(\s*([01]\d|2[0-3]):([0-5]\d)\s*[-–]\s*([01]\d|2[0-3]):([0-5]\d)\s*\)$/i.exec(clause.trim());
      if (!match) invalid();
      const start = +match[2] * 60 + +match[3], end = +match[4] * 60 + +match[5];
      if (end <= start) invalid();
      if (match[1].toLowerCase() === 'friday all day') {
        const selected = sessions.filter(s => s === 'Friday Morning' || s === 'Friday Afternoon');
        if (!selected.length) invalid();
        for (const session of selected) {
          if (overrides.has(session)) invalid();
          // All Day is a workday shorthand, never an approval or an additional availability selection.
          overrides.set(session, { start: Math.max(start, periods[session].start), end: Math.min(end, periods[session].end) });
        }
        continue;
      }
      const session = AVAILABILITY_PERIODS.find(s => s.toLowerCase() === match[1].toLowerCase())!;
      if (!sessions.includes(session) || overrides.has(session)) invalid();
      // Observations describe the teacher's workday; offers still start on the PTSC grid.
      const workdayStart = periods[session].start === MORNING_START_MINUTES ? iateSessions.includes(session) ? 450 : 510 : 810;
      const friday = session === 'Friday Morning' || session === 'Friday Afternoon';
      if (format === 'in_person' && !friday && (start < workdayStart || end > periods[session].end)) invalid();
      overrides.set(session, { start: format === 'in_person' && friday ? Math.max(start, periods[session].start) : start, end: format === 'in_person' && friday ? Math.min(end, periods[session].end) : end });
    }
  }
  return overrides;
}
export function availabilityRanges(sessions: AvailabilityPeriod[], observation: string, format: Format) {
  const overrides = observationRanges(sessions, observation, format);
  return sessions.map(session => ({ session, ...(overrides.get(session) ?? periods[session]) }));
}

// Resolve local wall time through America/Sao_Paulo, rather than the server's zone or a fixed offset.
function instant(date: string, minutes: number) {
  const [year, month, day] = date.split('-').map(Number), hour = Math.floor(minutes / 60), minute = minutes % 60;
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let result = target;
  for (let attempt = 0; attempt < 3; attempt++) {
    const p = parts(new Date(result)), observed = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    if (observed === target) return new Date(result).toISOString();
    result += target - observed;
  }
  return invalid();
}

/** Pure normalization: no bookings, PII, API calls or occupancy state in the source board. */
export function teacherAvailabilitySlots(rows: TeacherAvailability[], schedule: AvailabilitySchedule): Slot[] {
  const parsed = availabilityScheduleSchema.safeParse(schedule);
  if (!parsed.success) invalid();
  const slots = new Map<string, Slot>(), teachers = new Set<string>();
  const dates = parsed.data.dates.map(date => ({ date, weekday: new Date(`${date}T12:00:00Z`).getUTCDay() }));
  const add = (row: TeacherAvailability, date: string, start: number, end: number, format: Format, campus?: Campus) => {
    const id = `monday-slot:${row.teacherId}:${date}:${start}:${end}`, existing = slots.get(id);
    if (existing) {
      if (format === 'in_person' && existing.inPersonCampus && existing.inPersonCampus !== campus) invalid();
      if (!existing.formats.includes(format)) existing.formats.push(format);
      if (campus) existing.inPersonCampus = campus;
    } else slots.set(id, { id, teacherId: row.teacherId, start: instant(date, start), end: instant(date, end), formats: [format], enabled: true, ...(campus ? { inPersonCampus: campus } : {}) });
  };
  for (const source of rows) {
    // An explicit school correction changes location only; it never changes a student's main teacher.
    const row = parsed.data.parkWayOnlyTeacherIds.includes(source.teacherId) ? { ...source, inPersonSessions: [...new Set([...source.inPersonSessions, ...source.inPersonIateSessions ?? []])], inPersonIateSessions: [], onlineSessions: [...new Set([...source.onlineSessions, ...source.onlineIateSessions ?? []])], onlineIateSessions: [] } : source;
    // Multiple form submissions must be reconciled in Monday; silently merging them may reopen old limits.
    if (!row.teacherId || teachers.has(row.teacherId)) invalid();
    teachers.add(row.teacherId);
    const absent = new Set(parsed.data.unavailableDates.filter(w => w.teacherId === row.teacherId).map(w => w.date));
    const inPersonIate = row.inPersonIateSessions ?? [], onlineIate = row.onlineIateSessions ?? [];
    if (inPersonIate.some(p => row.inPersonSessions.includes(p))) invalid(); // A teacher cannot occupy both physical sites in one shift.
    for (const format of ['in_person', 'online'] as const) {
      const localSessions = format === 'in_person' ? row.inPersonSessions : row.onlineSessions, iateSessions = format === 'in_person' ? inPersonIate : onlineIate;
      if (new Set(iateSessions).size !== iateSessions.length || iateSessions.some(p => !['TTHM', 'TTHA'].includes(p))) invalid();
      const all = [...new Set([...localSessions, ...iateSessions])];
      if (new Set(localSessions).size !== localSessions.length) invalid();
      const restrictions = observationRanges(all, format === 'in_person' ? row.inPersonObservations : row.onlineObservations, format, iateSessions);
      const ranges = localSessions.filter(p => format === 'in_person' || !iateSessions.includes(p)).map(session => ({ session, ...(restrictions.get(session) ?? periods[session]) }));
      // This optional source is maintained by administration, outside the teacher form.
      const approvals = format === 'online' && row.approvedOnlineObservations?.trim() ? availabilityRanges(all, row.approvedOnlineObservations, 'online') : [];
      for (const range of ranges) {
        for (const { date } of dates.filter(d => !absent.has(d.date) && periods[range.session].weekdays.includes(d.weekday))) {
          const anchor = periods[range.session].start;
          // Keep one 20-minute grid across teacher restrictions and both formats.
          const approved = approvals.find(a => a.session === range.session);
          const lower = approved ? Math.min(anchor, approved.start) : anchor;
          const upper = approved ? Math.max(periods[range.session].end, approved.end) : periods[range.session].end;
          const first = anchor + Math.ceil((Math.max(range.start, lower) - anchor) / SLOT_STEP_MINUTES) * SLOT_STEP_MINUTES;
          const limit = Math.min(range.end, upper);
          for (let start = first; start + parsed.data.slotMinutes <= limit; start += SLOT_STEP_MINUTES) {
            const end = start + parsed.data.slotMinutes;
            // An approval cannot bridge a gap between the regular and approved ranges.
            const regular = start >= anchor && end <= periods[range.session].end;
            if (!regular && (!approved || start < approved.start || end > approved.end)) continue;
            // Stable across row order, form edits and modality changes; duration changes create new IDs.
            add(row, date, start, end, format, format === 'in_person' ? 'Park Way' : undefined);
          }
        }
      }
      // The coordinator approves the IATE grid; source selections and observations can only restrict it.
      for (const window of parsed.data.campusWindows.filter(w => w.teacherId === row.teacherId && iateSessions.includes(w.period) && !absent.has(w.date))) {
        const restriction = restrictions.get(window.period), approval = format === 'online' ? approvals.find(a => a.session === window.period) : undefined;
        const lower = Math.max(approval ? Math.min(window.startMinutes, approval.start) : window.startMinutes, restriction?.start ?? window.startMinutes), upper = Math.min(approval ? Math.max(window.endMinutes, approval.end) : window.endMinutes, restriction?.end ?? window.endMinutes);
        const first = window.startMinutes + Math.ceil((lower - window.startMinutes) / SLOT_STEP_MINUTES) * SLOT_STEP_MINUTES;
        for (let start = first; start + parsed.data.slotMinutes <= upper; start += SLOT_STEP_MINUTES) {
          const end = start + parsed.data.slotMinutes, regular = start >= window.startMinutes && end <= window.endMinutes;
          if (!regular && (!approval || start < approval.start || end > approval.end)) continue;
          add(row, window.date, start, end, format, format === 'in_person' ? 'IATE' : undefined);
        }
      }
    }
    // Explicit administrative exceptions do not broaden the recurring form selections or online offer.
    for (const extra of parsed.data.additionalInPersonSlots ?? []) {
      if (extra.teacherId === row.teacherId && !absent.has(extra.date)) {
        add(row, extra.date, extra.startMinutes, extra.endMinutes, 'in_person', extra.campus);
        if (extra.consecutiveFamilyKey) {
          const slot = slots.get(`monday-slot:${row.teacherId}:${extra.date}:${extra.startMinutes}:${extra.endMinutes}`)!;
          if (slot.formats.length !== 1) invalid();
          slot.consecutiveFamilyKey = extra.consecutiveFamilyKey;
        }
      }
    }
  }
  if ((parsed.data.additionalInPersonSlots ?? []).some(extra => !teachers.has(extra.teacherId))) invalid();
  return [...slots.values()].sort((a, b) => a.start.localeCompare(b.start) || a.teacherId.localeCompare(b.teacherId));
}
