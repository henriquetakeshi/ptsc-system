'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, MapPin, Video } from 'lucide-react';
import type { Action, Format, Slot } from '@/lib/domain/model';
import { contactSchema, maskPhone } from '@/lib/domain/validation';
import { dateKey, displayDate, displayTime } from '@/lib/domain/time';
import type { Dictionary, Lang } from '@/lib/i18n/dictionaries';
import { formatResendWait } from '@/lib/i18n/format-wait';
import { joinTeacherNames } from '@/lib/domain/teacher-names';
import { api, ApiError, type Bootstrap, type MeetingView, type StudentView } from './types';
import { Alert, DeliveryStatus, FamilyConflictDialog, Modal } from './ui';
import { approvedInPersonVenue, MEETING_VENUE_PENDING } from '@/lib/domain/venue';
import { StudentSearch } from './student-search';
import type { SlotHold } from '@/lib/integrations/slot-holds';
type AvailableSlot = Slot & { available: boolean; familyConflict?: boolean };
interface Result { id: string; revision: number; calendarState: string; deliveries: { channel: string; state: string; recipient: string }[] }
type SelectionHold = SlotHold & { studentId: string; slotId: string };
function releaseSelection(hold: SelectionHold) {
  // Best effort on close/navigation; the server expiry remains authoritative if the page disappears.
  void fetch('/api/ptsc/release-hold', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ studentId: hold.studentId, holdToken: hold.token }), keepalive: true }).catch(() => {});
}

export function BookingWizard({ action, meeting: initial, data, t, lang, onClose, onSaved }: { action: Action; meeting?: MeetingView; data: Bootstrap; t: Dictionary; lang: Lang; onClose: () => void; onSaved: () => Promise<void> }) {
  const consultationOnly = data.writesEnabled === false;
  const meeting = action === 'book' ? undefined : initial;
  const initialStudent = data.students?.find(s => s.id === initial?.studentId);
  const [step, setStep] = useState(action === 'book' ? 0 : action === 'cancel' ? 2 : 1);
  const [student, setStudent] = useState<StudentView | undefined>(action === 'book' ? undefined : initialStudent);
  const [format, setFormat] = useState<Format>(meeting ? meeting.format === 'online' && action === 'format' ? 'in_person' : meeting.format === 'in_person' && action === 'format' ? 'online' : meeting.format : 'in_person');
  const [moveDate, setMoveDate] = useState(action === 'reschedule'), [slots, setSlots] = useState<AvailableSlot[]>([]), [slotId, setSlotId] = useState(meeting?.slotId ?? ''), [selectedDay, setSelectedDay] = useState(meeting ? dateKey(meeting.start) : ''), [month, setMonth] = useState('');
  const [contact, setContact] = useState({ name: meeting?.contact?.name ?? '', email: meeting?.contact?.email ?? data.actor!.email, phone: maskPhone(meeting?.contact?.phone ?? ''), whatsappConsent: meeting?.contact?.whatsappConsent ?? false });
  const [reason, setReason] = useState(''), [consentedCancel, setConsentedCancel] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false), [fetching, setFetching] = useState(false), [result, setResult] = useState<Result | null>(null);
  const [proof, setProof] = useState(''), [verifiedEmail, setVerifiedEmail] = useState(''), [challenge, setChallenge] = useState(''), [code, setCode] = useState(''), [demoCode, setDemoCode] = useState('');
  const [hold, setHold] = useState<SelectionHold | null>(null), [holdSeconds, setHoldSeconds] = useState(0), holdRef = useRef<SelectionHold | null>(null);
  const [familyConflict, setFamilyConflict] = useState(false);
  const [showIateFridayNotice, setShowIateFridayNotice] = useState(false), iateFridayNoticeSeen = useRef(false);
  const [emailWait, setEmailWait] = useState(0), [emailWaitFor, setEmailWaitFor] = useState('');
  useEffect(() => () => { if (holdRef.current) releaseSelection(holdRef.current); }, []);
  useEffect(() => {
    if (!hold) return;
    const remaining = +new Date(hold.expiresAt) - +new Date(hold.serverNow), baseline = performance.now();
    const tick = () => setHoldSeconds(Math.max(0, Math.ceil((remaining - (performance.now() - baseline)) / 1000)));
    tick(); const timer = setInterval(tick, 1000); return () => clearInterval(timer);
  }, [hold]);
  useEffect(() => { if (!emailWait) return; const timer = setTimeout(() => setEmailWait(emailWait - 1), 1000); return () => clearTimeout(timer); }, [emailWait]);
  const idempotency = useRef<{ fingerprint: string; id: string } | null>(null);
  const originalEmail = meeting?.contact?.email ?? data.actor!.email;
  const adminBooking = data.actor!.role === 'admin' && action === 'book';
  const needsEmailProof = !adminBooking && contact.email.trim().toLowerCase() !== originalEmail && verifiedEmail !== contact.email.trim().toLowerCase();
  const effectiveAction = action === 'format' && moveDate ? 'reschedule' : action;
  const needsHold = effectiveAction === 'book' || effectiveAction === 'reschedule';
  const validHold = !needsHold || !!hold && hold.studentId === student?.id && hold.slotId === slotId && holdSeconds > 0;
  const abandonHold = () => { const previous = holdRef.current; holdRef.current = null; setHold(null); if (previous) releaseSelection(previous); };
  const title = consultationOnly ? t.viewSchedules : action === 'book' ? t.book : action === 'cancel' ? t.cancel : action === 'format' ? t.format : t.reschedule;
  const availabilityStudentId = student?.id, availabilityMeetingId = meeting?.id;
  useEffect(() => {
    if (!availabilityStudentId || action === 'cancel' || step !== 1) return;
    let active = true, pending = false; setFetching(true); setError('');
    const query = new URLSearchParams({ studentId: availabilityStudentId, format, ...(availabilityMeetingId ? { meetingId: availabilityMeetingId } : {}) });
    const reload = async () => {
      if (pending || document.visibilityState === 'hidden') return;
      pending = true;
      try {
        const rows = await api<AvailableSlot[]>(`/api/ptsc/availability?${query}`);
        if (!active) return;
        setSlots(rows);
        if (rows[0]) { setMonth(previous => previous || dateKey(rows[0].start).slice(0, 7)); setSelectedDay(previous => previous || dateKey(rows[0].start)); }
      } catch (e) { if (active) { setSlots([]); setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); } }
      finally { pending = false; if (active) setFetching(false); }
    };
    void reload();
    const timer = setInterval(() => { void reload(); }, 60000);
    const resume = () => { if (document.visibilityState === 'visible') void reload(); };
    document.addEventListener('visibilitychange', resume);
    return () => { active = false; clearInterval(timer); document.removeEventListener('visibilitychange', resume); };
    // Polling preserves the selected day and hold; confirmation revalidates the latest board state.
  }, [availabilityStudentId, format, availabilityMeetingId, action, step]);
  const selected = slots.find(s => s.id === slotId);
  const keepDate = action === 'format' && !moveDate;
  const scheduleValid = (keepDate ? !!selected && selected.formats.includes(format) : !!selected?.available) && validHold;
  const contactValid = contactSchema.safeParse(contact).success && !needsEmailProof;
  const chooseStudent = (s: StudentView) => {
    if (data.meetings?.some(m => m.studentId === s.id && m.status === 'active')) { setError('DUPLICATE'); return; }
    abandonHold(); setStudent(s); setStep(1); setError(''); setSlotId(''); setSelectedDay(''); setMonth('');
  };
  const chooseDay = (day: string) => {
    if (busy) return;
    abandonHold(); setSelectedDay(day); setSlotId('');
    const isFriday = new Date(`${day}T12:00:00Z`).getUTCDay() === 5;
    if (student?.campus === 'IATE' && isFriday && !iateFridayNoticeSeen.current) {
      iateFridayNoticeSeen.current = true;
      setShowIateFridayNotice(true);
    }
  };
  const selectSlot = async (slot: AvailableSlot) => {
    if (consultationOnly || !student || busy) return;
    setBusy(true); setError('');
    try {
      const selectedHold = await api<SlotHold>('/api/ptsc/hold', { studentId: student.id, slotId: slot.id, format, ...(meeting ? { meetingId: meeting.id } : {}) });
      const nextHold = { ...selectedHold, studentId: student.id, slotId: slot.id };
      holdRef.current = nextHold; setHold(nextHold); setSlotId(slot.id);
      setHoldSeconds(Math.max(0, Math.ceil((+new Date(nextHold.expiresAt) - +new Date(nextHold.serverNow)) / 1000)));
    } catch (e) { if (e instanceof ApiError && e.code === 'FAMILY_TIME_CONFLICT') { abandonHold(); setSlotId(''); setStep(1); if (action === 'format') setMoveDate(true); setFamilyConflict(true); } else setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); }
    finally { setBusy(false); }
  };
  const verifyEmail = async (verify: boolean) => {
    setBusy(true); setError('');
    try {
      if (!verify) { const r = await api<{ challengeId: string; demoCode?: string; retryAfter: number }>('/api/auth/contact-request', { email: contact.email }); setChallenge(r.challengeId); setDemoCode(r.demoCode ?? ''); setEmailWaitFor(contact.email.trim().toLowerCase()); setEmailWait(r.retryAfter); }
      else { const r = await api<{ proof: string; email: string }>('/api/auth/contact-verify', { challengeId: challenge, code }); setProof(r.proof); setVerifiedEmail(r.email); setChallenge(''); setCode(''); setDemoCode(''); }
    } catch (e) { setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); if (e instanceof ApiError && e.retryAfter) { setEmailWaitFor(contact.email.trim().toLowerCase()); setEmailWait(e.retryAfter); } }
    finally { setBusy(false); }
  };
  const confirm = async () => {
    if (consultationOnly || !student || !contactValid || !validHold) return;
    setBusy(true); setError('');
    const payload = { action: effectiveAction, studentId: student.id, meetingId: meeting?.id, slotId: action === 'cancel' || keepDate ? meeting?.slotId : slotId, format, contact, reason: action === 'cancel' ? reason : undefined, contactProof: proof || undefined, expectedRevision: meeting?.revision, holdToken: needsHold ? hold?.token : undefined };
    const fingerprint = JSON.stringify({ ...payload, holdToken: undefined });
    if (!idempotency.current || idempotency.current.fingerprint !== fingerprint) idempotency.current = { fingerprint, id: crypto.randomUUID() };
    try { const r = await api<Result>('/api/ptsc/operate', { ...payload, operationId: idempotency.current.id }); holdRef.current = null; setHold(null); setResult(r); setBusy(false); await onSaved(); }
    catch (e) { if (e instanceof ApiError && e.code === 'FAMILY_TIME_CONFLICT') { abandonHold(); setSlotId(''); setStep(1); if (action === 'format') setMoveDate(true); setFamilyConflict(true); } else setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); }
    finally { setBusy(false); }
  };
  const summary = (value: { start: string; end: string; format: Format }, label?: string) => <div className="review-summary">{label && <span className="eyebrow">{label}</span>}<h3>{student?.name}</h3><p>{student?.session} · {student?.campus} · {joinTeacherNames((value === meeting ? meeting.participantTeacherNames : selected?.participantTeacherNames) ?? [], lang) || student?.teacherName || data.teachers?.find(t => t.id === student?.teacherId)?.name}</p><strong>{displayDate(value.start, lang, { weekday: 'long' })}</strong><p>{displayTime(value.start)} – {displayTime(value.end)} · {t[value.format]}</p>{value.format === 'in_person' && <p>{(approvedInPersonVenue(value === meeting ? meeting.venueCampus ?? meeting.campus ?? student?.campus : selected?.inPersonCampus ?? student?.campus) ?? MEETING_VENUE_PENDING)[lang]}</p>}</div>;
  return <Modal title={title} closeLabel={t.close} onClose={() => { if (!busy) onClose(); }}>
    {result ? <div className="result"><div className="success-icon"><Check size={32}/></div><h2>{t.success}</h2>{data.actor!.role === 'admin' && <><p>{data.demo ? t.successDemo : t.successReal}</p><p className="small-note">{t.resultCalendar}</p><DeliveryStatus calendar={result.calendarState} deliveries={result.deliveries} t={t}/></>}<button className="button primary full" onClick={onClose}>{t.done}<ArrowRight size={18}/></button></div> : <>
      <ol className="steps">{(consultationOnly ? [t.stepStudent, t.stepSchedule] : [t.stepStudent, t.stepSchedule, t.stepReview]).map((label, i) => <li key={label} aria-current={step === i ? 'step' : undefined} className={step >= i ? 'complete' : ''}><span>{step > i ? <Check size={14}/> : i + 1}</span>{label}</li>)}</ol>
      {consultationOnly && <p className="notice info" role="status">{t.consultationNotice}</p>}{error && <Alert code={error} lang={lang}/>}
      {needsHold && hold && <div className={`notice ${holdSeconds > 0 ? 'info' : 'warning'}`} data-testid="slot-hold"><div><strong>{holdSeconds > 0 ? t.holdRemaining : t.holdExpired}{holdSeconds > 0 ? ` ${Math.floor(holdSeconds / 60)}:${String(holdSeconds % 60).padStart(2, '0')}` : ''}</strong><p className="small-note">{t.holdStarted} {new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(new Date(hold.acquiredAt))} · {t.timezone}</p><p className="small-note">{t.holdHint}</p>{holdSeconds === 0 && selected && <button type="button" className="button secondary" disabled={busy} onClick={() => selectSlot(selected)}>{t.holdAgain}</button>}</div></div>}
      {step === 0 && <section><h3 className="wizard-title">{t.findStudent}</h3><StudentSearch autoFocus selected={student} onClear={() => { abandonHold(); setStudent(undefined); }} onSelect={chooseStudent} disabled={busy} t={t} lang={lang}/></section>}
      {step === 1 && <section><h3 className="wizard-title">{action === 'format' ? t.formatTitle : t.scheduleTitle}</h3><p className="small-note">{student?.name} · {student?.session} · {student?.campus}</p>{meeting && summary(meeting, t.currentMeeting)}
        <fieldset><legend>{t.modality}</legend><div className="format-options">{(['in_person', 'online'] as const).map(f => <button type="button" disabled={busy} key={f} className={`format-option ${format === f ? 'selected' : ''}`} aria-pressed={format === f} onClick={() => { setFormat(f); if (!keepDate) { abandonHold(); setSlotId(''); } }}>{f === 'online' ? <Video size={21}/> : <MapPin size={21}/>}<span>{t[f]}</span>{format === f && <Check size={17}/>}</button>)}</div></fieldset>
        {action === 'format' && <label className="checkbox"><input type="checkbox" disabled={busy} checked={moveDate} onChange={e => { abandonHold(); setMoveDate(e.target.checked); setSlotId(e.target.checked ? '' : meeting!.slotId); }}/>{t.changeDate}</label>}
        {keepDate ? <div className="notice info">{fetching ? t.loading : scheduleValid ? t.keepDate : t.noSlots}</div> : <><div className="notice info small">{t.sameDay}</div><p className="small-note">{t.slotTiming}</p>{fetching ? <div className="skeleton" role="status">{t.loading}</div> : <><CalendarPicker slots={slots} month={month} onMonth={setMonth} selectedDay={selectedDay} onDay={chooseDay} lang={lang} t={t}/><h3 className="slot-heading">{t.chooseTime}{selectedDay && ` · ${displayDate(`${selectedDay}T12:00:00-03:00`, lang)}`}</h3><div className="slots">{slots.filter(s => dateKey(s.start) === selectedDay).map(s => consultationOnly ? <div key={s.id} className={`slot slot-consultation ${s.available ? '' : 'unavailable'}`}><span className="slot-time"><span>{displayTime(s.start)}</span><small>– {displayTime(s.end)}</small></span><small>{s.available ? t.available : t.occupied}</small></div> : <button key={s.id} type="button" className={`slot ${s.id === slotId ? 'selected' : ''}`} disabled={busy || !s.available && !s.familyConflict} aria-pressed={s.id === slotId} onClick={() => selectSlot(s)} title={s.familyConflict ? t.familyConflictMessage : !s.available ? t.occupied : t.available}><span className="slot-time"><span>{displayTime(s.start)}</span><small>– {displayTime(s.end)}</small></span>{s.id === slotId && <Check size={15}/>}</button>)}</div>{!slots.some(s => s.available) && <p className="notice warning">{t.noSlots}</p>}<div className="slot-legend"><span><i className="selected-dot"/>{t.selected}</span><span><i/>{t.available}</span><span><i className="occupied-dot"/>{t.occupied}</span></div></>}</>}
        <div className="wizard-actions">{action === 'book' && <button className="button secondary" disabled={busy} onClick={() => { abandonHold(); setStep(0); }}><ArrowLeft size={17}/>{t.back}</button>}<button className="button primary" disabled={consultationOnly || busy || !scheduleValid || fetching} onClick={() => { setStep(2); setError(''); }}>{t.next}<ArrowRight size={17}/></button></div>
      </section>}
      {step === 2 && <form onSubmit={e => { e.preventDefault(); void confirm(); }}><h3 className="wizard-title">{action === 'cancel' ? t.cancel : t.reviewTitle}</h3>
        {meeting && summary(meeting, t.currentMeeting)}{action !== 'cancel' && selected && summary({ ...selected, format }, meeting ? t.newMeeting : undefined)}
        {action === 'cancel' && <div className="notice warning">{t.cancelWarning}</div>}
        <h3 className="contact-title">{t.contactTitle}</h3><label className="field"><span>{t.parentName}</span><input required minLength={5} maxLength={120} autoComplete="name" value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })}/></label>
        <div className="contact-grid"><label className="field"><span>{t.email}</span><input required type="email" maxLength={254} autoComplete="email" value={contact.email} onChange={e => { setContact({ ...contact, email: e.target.value }); setChallenge(''); setProof(''); setVerifiedEmail(''); }}/></label><label className="field"><span>{t.phone}</span><input required type="tel" maxLength={16} placeholder="(61) 99999-9999" autoComplete="tel-national" value={contact.phone} onChange={e => setContact({ ...contact, phone: maskPhone(e.target.value) })}/></label></div>
        <p className="small-note">{adminBooking ? t.adminBookingContactHint : t.contactEmailHint}</p>{needsEmailProof && <div className="email-verification"><button className="button secondary" type="button" disabled={busy || emailWaitFor === contact.email.trim().toLowerCase() && emailWait > 0} onClick={() => verifyEmail(false)}>{t.verifyNew}{emailWaitFor === contact.email.trim().toLowerCase() && emailWait > 0 ? ` (${formatResendWait(emailWait, lang)})` : ''}</button>{challenge && <><label className="field"><span>{t.code}</span><input inputMode="numeric" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))}/></label>{demoCode && <div className="dev-code"><small>{t.demoCode}</small><strong>{demoCode}</strong></div>}<button type="button" className="button secondary" disabled={busy || code.length !== 6} onClick={() => verifyEmail(true)}>{t.verifyNewCode}</button></>}</div>}{verifiedEmail === contact.email.trim().toLowerCase() && proof && <p className="verified"><Check size={16}/>{t.emailVerified}</p>}
        <label className="checkbox"><input type="checkbox" checked={contact.whatsappConsent} onChange={e => setContact({ ...contact, whatsappConsent: e.target.checked })}/>{t.consent}</label>
        {action === 'cancel' && <><label className="field"><span>{t.reason}</span><textarea rows={3} maxLength={500} value={reason} placeholder={t.reasonPlaceholder} onChange={e => setReason(e.target.value)}/></label><label className="checkbox"><input type="checkbox" checked={consentedCancel} onChange={e => setConsentedCancel(e.target.checked)}/>{t.confirmCancel}</label></>}
        <p className="timezone">{t.timezone}</p><div className="wizard-actions">{action !== 'cancel' && <button className="button secondary" type="button" disabled={busy} onClick={() => setStep(1)}><ArrowLeft size={17}/>{t.back}</button>}<button className={`button ${action === 'cancel' ? 'danger' : 'primary'}`} disabled={busy || !contactValid || !validHold || action === 'cancel' && !consentedCancel}>{busy ? t.saving : action === 'cancel' ? t.confirmCancel : effectiveAction === 'reschedule' ? t.confirmReschedule : action === 'format' ? t.confirmFormat : t.confirmBook}<Check size={18}/></button></div>
      </form>}
    </>}
    {familyConflict && <FamilyConflictDialog t={t} onClose={() => setFamilyConflict(false)}/>}
    {showIateFridayNotice && <Modal title={t.iateFridayNoticeTitle} closeLabel={t.close} onClose={() => setShowIateFridayNotice(false)}><p className="notice info" data-testid="iate-friday-notice">{t.iateFridayNotice}</p><div className="wizard-actions"><button type="button" className="button primary" onClick={() => setShowIateFridayNotice(false)}>{t.understood}</button></div></Modal>}
  </Modal>;
}

function CalendarPicker({ slots, month, onMonth, selectedDay, onDay, lang, t }: { slots: AvailableSlot[]; month: string; onMonth: (s: string) => void; selectedDay: string; onDay: (s: string) => void; lang: Lang; t: Dictionary }) {
  const [year, m] = (month || dateKey(new Date()).slice(0, 7)).split('-').map(Number);
  const firstDay = new Date(Date.UTC(year, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const move = (delta: number) => { const d = new Date(Date.UTC(year, m - 1 + delta, 1)); onMonth(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`); };
  const labels = lang === 'pt' ? ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  return <section className="calendar" aria-label={t.chooseDay}><div className="calendar-head"><h3><CalendarDays size={18}/>{displayDate(`${year}-${String(m).padStart(2, '0')}-15T12:00:00-03:00`, lang, { day: undefined, month: 'long', year: 'numeric' })}</h3><div><button className="icon-button" type="button" aria-label={t.previousMonth} onClick={() => move(-1)}><ChevronLeft size={19}/></button><button className="icon-button" type="button" aria-label={t.nextMonth} onClick={() => move(1)}><ChevronRight size={19}/></button></div></div><div className="calendar-grid">{labels.map((l, i) => <span className="weekday" key={`l${i}`}>{l}</span>)}{Array.from({ length: firstDay }, (_, i) => <span key={`e${i}`}/>)}{Array.from({ length: days }, (_, i) => {
    const day = `${year}-${String(m).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`, available = slots.some(s => dateKey(s.start) === day && s.available);
    const selectable = available || slots.some(s => dateKey(s.start) === day && s.familyConflict);
    return <button key={day} type="button" aria-label={displayDate(`${day}T12:00:00-03:00`, lang, { weekday: 'long', year: 'numeric' })} aria-pressed={selectedDay === day} disabled={!selectable} onClick={() => onDay(day)} className={selectedDay === day ? 'selected' : ''}>{i + 1}{available && <i/>}</button>;
  })}</div></section>;
}
