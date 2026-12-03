import type { Clock, Meeting, Role, Slot } from './model';
import { MINIMUM_NOTICE_MINUTES, MEETING_BREAK_MINUTES } from './scheduling-policy';
export const TIME_ZONE = 'America/Sao_Paulo';
export const systemClock: Clock = { now: () => new Date() };
export function parts(date: Date) {
  const values = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date).map(x => [x.type, x.value]));
  return { year: +values.year, month: +values.month, day: +values.day, hour: +values.hour, minute: +values.minute, second: +values.second };
}
export function dayNumber(date: Date) { const p = parts(date); return Date.UTC(p.year, p.month - 1, p.day); }
export function dateKey(value: string | Date) { const p = parts(new Date(value)); return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`; }
export function hasMinimumNotice(start: string, now: Date) {
  const instant = +new Date(start);
  return Number.isFinite(instant) && Number.isFinite(+now) && instant - +now >= MINIMUM_NOTICE_MINUTES * 60000;
}
export function canManage(role: Role, start: string, now: Date) {
  if (role === 'admin') return true;
  if (role === 'teacher') return false;
  return hasMinimumNotice(start, now);
}
export function canBook(slot: Pick<Slot, 'start' | 'end'>, now: Date) {
  const start = new Date(slot.start), end = new Date(slot.end);
  return Number.isFinite(+end) && +end > +start && hasMinimumNotice(slot.start, now);
}
/** A display grouping only: elapsed time never changes the persisted meeting status. */
export function hasMeetingEnded(meeting: Pick<Meeting, 'status' | 'end'>, now: Date) {
  const end = +new Date(meeting.end);
  return meeting.status === 'active' && Number.isFinite(end) && Number.isFinite(+now) && end <= +now;
}
export function overlaps(a: Pick<Slot, 'start' | 'end'>, b: Pick<Slot, 'start' | 'end'>) { return +new Date(a.start) < +new Date(b.end) && +new Date(b.start) < +new Date(a.end); }
/** The same teacher needs five full minutes between meetings, in either order. */
export function conflictsWithBreak(a: Pick<Slot, 'start' | 'end'>, b: Pick<Slot, 'start' | 'end'>) {
  const gap = MEETING_BREAK_MINUTES * 60000;
  return +new Date(a.start) < +new Date(b.end) + gap && +new Date(b.start) < +new Date(a.end) + gap;
}
export function displayDate(value: string, lang: 'pt' | 'en', options?: Intl.DateTimeFormatOptions) { return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'long', ...options }).format(new Date(value)); }
export function displayTime(value: string) { return new Intl.DateTimeFormat('pt-BR', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value)); }
