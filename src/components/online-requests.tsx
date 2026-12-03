'use client';
import { useRef, useState } from 'react';
import { CalendarDays, Clock3, MapPin, MessageSquareText, Video, ChevronRight, UserRound } from 'lucide-react';
import { joinTeacherNames } from '@/lib/domain/teacher-names';
import { canScheduleStudent } from '@/lib/domain/campus';
import { PTSC_CAMPAIGN_DATES } from '@/lib/domain/campaign';
import { displayDate, displayTime } from '@/lib/domain/time';
import { maskPhone } from '@/lib/domain/validation';
import type { Dictionary, Lang } from '@/lib/i18n/dictionaries';
import { api, ApiError, type Bootstrap, type MeetingView, type StudentView } from './types';
import { Alert, FamilyConflictDialog, Modal } from './ui';
import { StudentSearch } from './student-search';
import type { Format } from '@/lib/domain/model';
import { approvedInPersonVenue, MEETING_VENUE_PENDING } from '@/lib/domain/venue';

const copy = {
  pt: { title: 'Solicitações de horário', request: 'Solicitar outro horário', hint: 'Reuniões de 15 minutos, com intervalo de 5 minutos. Horários fora da oferta dependem de análise da administração e confirmação da jornada do professor.', reason: 'Motivo da solicitação', send: 'Enviar solicitação', pending: 'Em análise', approved: 'Aprovada', rejected: 'Recusada', withdrawn: 'Encerrada', warning: 'A solicitação não reserva o horário nem confirma uma reunião. Sua reunião atual será preservada até uma aprovação.', confirm: 'Confirmei a disponibilidade de todos os professores envolvidos e o local, quando presencial, para este horário.', approve: 'Aprovar solicitação', reject: 'Recusar solicitação', decision: 'Observação da administração', noRequests: 'Nenhuma solicitação registrada.', current: 'Reunião atual preservada', proposed: 'Horário solicitado', sent: 'Solicitação enviada para análise.', reviewed: 'Análise registrada.', contact: 'Estes dados servem para a solicitação e usam seu e-mail verificado. O contato de uma reunião já existente será mantido.', busy: 'Salvando…' },
  en: { title: 'Time requests', request: 'Request another time', hint: 'Meetings last 15 minutes, with a 5-minute break. Times outside the offer require administrative review and confirmation of the teacher’s work schedule.', reason: 'Reason for the request', send: 'Submit request', pending: 'Under review', approved: 'Approved', rejected: 'Declined', withdrawn: 'Closed', warning: 'A request does not reserve a time or confirm a meeting. Your current meeting stays in place until approval.', confirm: 'I confirmed every participating teacher’s availability and the location, when in person, for this time.', approve: 'Approve request', reject: 'Decline request', decision: 'Administrative note', noRequests: 'No requests recorded.', current: 'Current meeting preserved', proposed: 'Requested time', sent: 'Request submitted for review.', reviewed: 'Review recorded.', contact: 'These details are for the request and use your verified email. An existing meeting keeps its registered contact.', busy: 'Saving…' }
};

function Review({ m, lang, t, disabled, eligible, refresh }: { m: MeetingView; lang: Lang; t: Dictionary; disabled: boolean; eligible: boolean; refresh: () => Promise<void> }) {
  const c = copy[lang], [confirmed, setConfirmed] = useState(false), [reason, setReason] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const identity = useRef({ fingerprint: '', id: '' });
  const [familyConflict, setFamilyConflict] = useState(false);
  const review = async (decision: 'approve' | 'reject') => {
    const input = { meetingId: m.id, requestId: m.onlineRequest!.id, expectedRevision: m.revision, decision, teacherConfirmed: confirmed, reason };
    const fingerprint = JSON.stringify(input);
    if (identity.current.fingerprint !== fingerprint) identity.current = { fingerprint, id: crypto.randomUUID() };
    setBusy(true); setError('');
    try { await api('/api/ptsc/review-online', { ...input, operationId: identity.current.id }); await refresh(); }
    catch (e) { if (e instanceof ApiError && e.code === 'FAMILY_TIME_CONFLICT') setFamilyConflict(true); else setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); }
    finally { setBusy(false); }
  };
  return <div className="request-review">{error && <Alert code={error} lang={lang}/>}<label className="field"><span>{c.decision}</span><textarea maxLength={500} value={reason} onChange={e => setReason(e.target.value)} disabled={busy}/></label><label className="checkbox"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} disabled={busy}/><span>{c.confirm}</span></label><div className="request-actions"><button type="button" className="button primary" disabled={busy || disabled || !eligible || !confirmed} onClick={() => review('approve')}>{busy ? c.busy : c.approve}</button><button type="button" className="button secondary" disabled={busy || disabled} onClick={() => review('reject')}>{c.reject}</button></div><p className="small-note">{t.timezone}</p>{familyConflict && <FamilyConflictDialog t={t} onClose={() => setFamilyConflict(false)}/>}</div>;
}


function RequestDetails({ m, data, lang, t, refresh }: { m: MeetingView; data: Bootstrap; lang: Lang; t: Dictionary; refresh: () => Promise<void> }) {
  const c = copy[lang], r = m.onlineRequest!, student = data.students?.find(student => student.id === m.studentId);
  const admin = data.actor?.role === 'admin';
  const teacherNames = joinTeacherNames(m.participantTeacherNames ?? data.teachers?.filter(teacher => (m.participantTeacherIds ?? [m.teacherId]).includes(teacher.id)).map(teacher => teacher.name) ?? [], lang);
  return <article className="request-detail" data-testid="online-request-details">
    <div className="request-heading"><div><span className="eyebrow">{m.campus ?? student?.campus} · {student?.session}</span><h3>{student?.name}</h3><p className="small-note">{teacherNames}</p></div><span className={`badge request-state ${r.status}`}>{c[r.status]}</span></div>
    <div className="request-schedule"><span className="eyebrow">{c.proposed}</span><strong><CalendarDays size={18}/>{displayDate(r.start, lang, { weekday: 'long' })}</strong><span><Clock3 size={17}/>{displayTime(r.start)} – {displayTime(r.end)} · {t[r.format ?? 'online']}</span>{r.format === 'in_person' && <span><MapPin size={17}/>{(approvedInPersonVenue(r.venueCampus ?? student?.campus) ?? MEETING_VENUE_PENDING)[lang]}</span>}</div>
    <div className="request-description"><span className="eyebrow">{c.reason}</span><p className="request-reason">{r.reason}</p></div>
    {admin && r.contact && <div className="request-contact"><UserRound size={18}/><div><strong>{r.contact.name}</strong><span>{r.contact.email}</span><span>{maskPhone(r.contact.phone)}</span></div></div>}
    {m.status === 'active' && r.status === 'pending' && <p className="notice info small">{c.current}: {displayDate(m.start, lang)} · {displayTime(m.start)}</p>}
    {r.decisionReason && <div className="request-description"><span className="eyebrow">{c.decision}</span><p className="request-reason">{r.decisionReason}</p></div>}
    {admin && r.status === 'pending' && <Review key={`${m.id}:${m.revision}`} m={m} lang={lang} t={t} disabled={!data.writesEnabled} eligible={canScheduleStudent(student)} refresh={refresh}/>}
  </article>;
}

export function OnlineRequestsPanel({ data, lang, t, refresh, requestMeetings, embedded = false }: { data: Bootstrap; lang: Lang; t: Dictionary; refresh: () => Promise<void>; requestMeetings?: MeetingView[]; embedded?: boolean }) {
  const c = copy[lang], [open, setOpen] = useState(false), [selected, setSelected] = useState<StudentView>(), [date, setDate] = useState<string>(PTSC_CAMPAIGN_DATES[0]), [time, setTime] = useState('19:00');
  const [name, setName] = useState(''), [phone, setPhone] = useState(''), [reason, setReason] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [success, setSuccess] = useState(false);
  const [format, setFormat] = useState<Format>('online');
  const identity = useRef({ fingerprint: '', id: '' });
  const [familyConflict, setFamilyConflict] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  if (data.actor?.role === 'teacher' || !data.actor) return null;
  const admin = data.actor.role === 'admin', meetings = requestMeetings ?? data.meetings ?? [], requests = meetings.filter(m => m.onlineRequest).sort((a, b) => b.onlineRequest!.requestedAt.localeCompare(a.onlineRequest!.requestedAt));
  const detail = requests.find(meeting => meeting.id === detailId);
  const submit = async () => {
    if (!selected) return;
    const input = { studentId: selected.id, start: `${date}T${time}:00-03:00`, format, reason, contact: { name, email: data.actor!.email, phone, whatsappConsent: false } };
    const fingerprint = JSON.stringify(input);
    if (identity.current.fingerprint !== fingerprint) identity.current = { fingerprint, id: crypto.randomUUID() };
    setBusy(true); setError('');
    try { await api('/api/ptsc/request-online', { ...input, operationId: identity.current.id }); setOpen(false); setSuccess(true); await refresh(); }
    catch (e) { if (e instanceof ApiError && e.code === 'FAMILY_TIME_CONFLICT') setFamilyConflict(true); else setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); }
    finally { setBusy(false); }
  };
  return <section className={`requests-section${embedded ? ' requests-embedded' : ''}`} aria-label={c.title}>
    {!embedded && <div className="section-heading"><h2>{c.title}</h2>{!admin && <button className="button secondary" disabled={!data.writesEnabled} onClick={() => { setSelected(undefined); setFormat('online'); setError(''); setSuccess(false); setOpen(true); }}>{c.request}</button>}</div>}
    <p className="small-note request-intro">{c.hint}</p>{success && <p className="notice info" role="status">{c.sent}</p>}
    <div className="meeting-list request-list">{requests.map(m => {
      const r = m.onlineRequest!, student = data.students?.find(student => student.id === m.studentId);
      const teacherNames = joinTeacherNames(m.participantTeacherNames ?? data.teachers?.filter(teacher => (m.participantTeacherIds ?? [m.teacherId]).includes(teacher.id)).map(teacher => teacher.name) ?? [], lang);
      return <article className="meeting-row card request-row" key={m.id} data-testid="online-request">
        <button type="button" className="meeting-row-open" aria-haspopup="dialog" aria-label={`${t.viewDetails}: ${student?.name} · ${c.title}`} onClick={() => setDetailId(m.id)}>
          <span className="row-student"><span className="eyebrow">{m.campus ?? student?.campus} · {student?.session}</span><strong>{student?.name}</strong></span>
          <span className="row-field"><small>{t.teacherLabel}</small><span>{teacherNames}</span></span>
          <span className="row-field"><small>{c.proposed}</small><span>{displayDate(r.start, lang)}</span><strong>{displayTime(r.start)} – {displayTime(r.end)}</strong></span>
          <span className="row-field"><span>{r.format === 'in_person' ? <MapPin size={15}/> : <Video size={15}/>} {t[r.format ?? 'online']}</span>{r.format === 'in_person' && <small>{(approvedInPersonVenue(r.venueCampus ?? student?.campus) ?? MEETING_VENUE_PENDING)[lang]}</small>}</span>
          <span className="row-state"><span className={`badge request-state ${r.status}`}>{c[r.status]}</span><span className="row-details-label">{t.viewDetails}<ChevronRight size={15}/></span></span>
        </button>
      </article>;
    })}{!requests.length && <div className="empty card request-empty"><MessageSquareText size={34}/><p>{c.noRequests}</p></div>}</div>
    {detail && <Modal title={c.title} closeLabel={t.close} onClose={() => setDetailId(null)}><RequestDetails m={detail} data={data} lang={lang} t={t} refresh={refresh}/></Modal>}
    {familyConflict && <FamilyConflictDialog t={t} onClose={() => setFamilyConflict(false)}/>}
    {open && <Modal title={c.request} closeLabel={t.close} onClose={() => { if (!busy) setOpen(false); }}><p className="notice warning">{c.warning}</p>{error && <Alert code={error} lang={lang}/>}<form onSubmit={e => { e.preventDefault(); void submit(); }}><StudentSearch selected={selected} onSelect={setSelected} onClear={() => setSelected(undefined)} disabled={busy} autoFocus t={t} lang={lang}/><label className="field"><span>{t.modality}</span><select value={format} onChange={e => setFormat(e.target.value as Format)} disabled={busy}><option value="online">{t.online}</option><option value="in_person">{t.in_person}</option></select></label>{format === 'in_person' && selected && <p className="notice info small">{selected.campus === 'IATE' && new Date(`${date}T12:00:00Z`).getUTCDay() === 5 ? t.iateFridayNotice : (approvedInPersonVenue(selected.campus) ?? MEETING_VENUE_PENDING)[lang]}</p>}<div className="contact-grid"><label className="field"><span>{t.date}</span><select aria-label={t.date} value={date} onChange={e => setDate(e.target.value)} disabled={busy}>{PTSC_CAMPAIGN_DATES.map(day => <option key={day} value={day}>{displayDate(`${day}T12:00:00-03:00`, lang)}</option>)}</select></label><label className="field"><span>{t.time}</span><input type="time" step={60} required value={time} onChange={e => setTime(e.target.value)} disabled={busy}/></label></div><label className="field"><span>{t.parentName}</span><input autoComplete="name" required minLength={5} maxLength={120} value={name} onChange={e => setName(e.target.value)} disabled={busy}/></label><label className="field"><span>{t.phone}</span><input type="tel" autoComplete="tel" required maxLength={17} value={phone} onChange={e => setPhone(maskPhone(e.target.value))} disabled={busy}/></label><p className="small-note">{c.contact} {data.actor.email}</p><label className="field"><span>{c.reason}</span><textarea minLength={5} maxLength={500} required value={reason} onChange={e => setReason(e.target.value)} disabled={busy}/></label><div className="wizard-actions"><button className="button primary" disabled={busy || !data.writesEnabled || !selected}>{busy ? c.busy : c.send}</button></div></form></Modal>}</section>;
}
