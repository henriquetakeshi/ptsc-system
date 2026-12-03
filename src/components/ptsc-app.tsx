'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Check, ChevronRight, Clock3, Globe2, HeartHandshake, LogOut, MapPin, Plus, RefreshCw, ShieldCheck, Video } from 'lucide-react';
import { en, pt, type Dictionary, type Lang } from '@/lib/i18n/dictionaries';
import { formatResendWait } from '@/lib/i18n/format-wait';
import { canManage, conflictsWithBreak, dateKey, displayDate, displayTime, hasMeetingEnded } from '@/lib/domain/time';
import { maskPhone } from '@/lib/domain/validation';
import { canScheduleStudent } from '@/lib/domain/campus';
import { approvedInPersonVenue, MEETING_VENUE_PENDING } from '@/lib/domain/venue';
import { joinTeacherNames } from '@/lib/domain/teacher-names';
import type { Action } from '@/lib/domain/model';
import { api, ApiError, type Bootstrap, type MeetingView } from './types';
import { Alert, DeliveryStatus, Header, Modal } from './ui';
import { BookingWizard } from './wizard';
import { OnlineRequestsPanel } from './online-requests';
import { StaffLogin } from './staff-login';
import { PublicLinks } from './public-links';

export function PtscApp({ area }: { area: 'guardian' | 'admin' }) {
  const [lang, setLang] = useState<Lang>('pt'), [data, setData] = useState<Bootstrap | null>(null), [error, setError] = useState(''), [loading, setLoading] = useState(true);
  const [wizard, setWizard] = useState<{ action: Action; meeting?: MeetingView } | null>(null);
  const t = lang === 'pt' ? pt : en;
  const refresh = useCallback(async () => {
    setError(''); setLoading(true);
    try { setData(await api<Bootstrap>('/api/ptsc/bootstrap')); } catch (e) { setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const saved = localStorage.getItem('ptsc-language'); if (saved === 'en') setLang('en'); void refresh(); }, [refresh]);
  useEffect(() => { document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'; localStorage.setItem('ptsc-language', lang); }, [lang]);
  useEffect(() => {
    if (!data?.actor) return;
    const interval = setInterval(() => { void refresh(); }, 60000);
    return () => clearInterval(interval);
  }, [data?.actor, refresh]);
  const logout = async () => { try { await api('/api/auth/logout', {}); await refresh(); } catch (e) { setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); } };
  return <>
    <a href="#main" className="skip-link">{t.skip}</a>
    <Header lang={lang} onLang={setLang}/>
    <main id="main" className="container">
      {data?.demo && <div className="demo-banner"><span className="demo-dot"/><strong>{t.demo}</strong><span>{t.demoInfo}</span></div>}
      {error && <div className="error-block"><Alert code={error} lang={lang}/><button className="button secondary" onClick={refresh}><RefreshCw size={16}/>{t.retry}</button></div>}
      {loading && !data && !error && <div className="skeletons" role="status"><div className="skeleton"/><p>{t.loading}</p><div className="skeleton"/></div>}
      {data && !data.actor && (area === 'admin' ? <StaffLogin t={t} lang={lang} demo={data.demo} onLogin={refresh}/> : <Login t={t} lang={lang} demo={data.demo} onLogin={refresh}/>)}
      {data?.actor && (area === 'admin' && data.actor.role === 'guardian' ? <div className="card"><Alert code="FORBIDDEN" lang={lang}/><button className="button secondary" onClick={logout}>{t.logout}</button></div> : <>
        <div className="session-line"><span><ShieldCheck size={15}/>{t[data.actor.role]} · {data.actor.email}</span><div><button className="text-button" onClick={async () => { try { await api('/api/auth/renew', {}); await refresh(); } catch (e) { setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); } }}>{t.renew}</button><button className="text-button" onClick={logout}><LogOut size={15}/>{t.logout}</button></div></div>
        <section className="page-intro"><span className="eyebrow">PARENT · TEACHER · STUDENT</span><h1>{data.actor.role === 'guardian' ? t.welcome : data.actor.role === 'teacher' ? t.teacherTitle : t.adminTitle}</h1><p>{data.actor.role === 'guardian' ? t.homeDescription : data.actor.role === 'teacher' ? t.teacherIntro : t.adminIntro}</p></section>
        {data.actor.role === 'teacher' ? <div className="notice info"><ShieldCheck size={20}/>{t.readOnly}</div> : <div className="conversation-strip"><div className="icon-tile yellow"><HeartHandshake size={28}/></div><div><h2>{t.tagline}</h2><p>{data.actor.role === 'admin' ? t.adminManageNotice : t.cutoff}</p></div><button className="button primary" onClick={() => setWizard({ action: 'book' })}><Plus size={19}/>{data.writesEnabled === false ? t.viewSchedules : t.book}</button></div>}
        {!data.writesEnabled && <div className="notice warning">{t.writesDisabled}</div>}
        {data.whatsappPending && <div className="notice info">{t.whatsappPendingNotice}</div>}
        {data.actor.role === 'admin' && !!data.unassignedStudents && <div className="notice warning">{data.unassignedStudents} · {t.unassignedStudents}</div>}
        <p className="small-note">{t.bookingScope}</p>
        <Meetings data={data} t={t} lang={lang} manage={(action, meeting) => setWizard({ action, meeting })} refresh={refresh}/>
        {data.actor.role === 'guardian' && <OnlineRequestsPanel data={data} t={t} lang={lang} refresh={refresh}/>}
        <p className="support">{t.support}</p>
        {wizard && <BookingWizard key={`${wizard.action}:${wizard.meeting?.id ?? 'new'}`} action={wizard.action} meeting={wizard.meeting} data={data} t={t} lang={lang} onClose={() => setWizard(null)} onSaved={refresh}/>}
      </>)}
    </main><footer className="container footer"><span>{t.footer}</span><PublicLinks lang={lang}/><span>{t.footerNote}</span></footer>
  </>;
}

function Login({ t, lang, demo, onLogin }: { t: Dictionary; lang: Lang; demo: boolean; onLogin: () => Promise<void> }) {
  const [email, setEmail] = useState(''), [code, setCode] = useState(''), [challenge, setChallenge] = useState(''), [demoCode, setDemoCode] = useState(''), [wait, setWait] = useState(0), [busy, setBusy] = useState(false), [error, setError] = useState('');
  useEffect(() => { if (!wait) return; const timer = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(timer); }, [wait]);
  const request = async () => {
    setBusy(true); setError('');
    try { const result = await api<{ challengeId: string; demoCode?: string; retryAfter: number }>('/api/auth/request', { email, area: 'guardian' }); setChallenge(result.challengeId); setDemoCode(result.demoCode ?? ''); setCode(''); setWait(result.retryAfter); }
    catch (e) { setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); if (e instanceof ApiError && e.retryAfter) setWait(e.retryAfter); }
    finally { setBusy(false); }
  };
  const verify = async () => {
    setBusy(true); setError('');
    try { await api('/api/auth/verify', { challengeId: challenge, code, area: 'guardian' }); await onLogin(); }
    catch (e) { setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); }
    finally { setBusy(false); }
  };
  return <div className="login-layout"><section className="login-story"><span className="eyebrow">PARENT · TEACHER · STUDENT CONFERENCE</span><div className="story-symbol" aria-hidden="true"><HeartHandshake size={58} strokeWidth={1.3}/><span className="spark">✦</span></div><h1>{t.loginTitle}</h1><p>{t.loginIntro}</p><div className="story-note"><span className="small-line"/>{t.tagline}</div></section>
    <section className="login-card card"><div className="login-icon"><ShieldCheck size={25}/></div><h2>{challenge ? t.otpTitle : t.loginHeading}</h2><p className="muted">{challenge ? t.otpDescription : t.loginDescription}</p>
      <form onSubmit={e => { e.preventDefault(); void (challenge ? verify() : request()); }}>
        {error && <Alert code={error} lang={lang}/>}
        <label className="field"><span>{t.email}</span><input type="email" autoComplete="email" required maxLength={254} placeholder={t.emailPlaceholder} value={email} disabled={!!challenge || busy} onChange={e => setEmail(e.target.value)}/></label>
        {challenge && <><label className="field"><span>{t.code}</span><input autoFocus autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))}/></label>{demoCode && <div className="dev-code"><small>{t.demoCode}</small><strong data-testid="demo-code">{demoCode}</strong></div>}</>}
        <button className="button primary full" disabled={busy || !!challenge && code.length !== 6}>{busy ? t.loading : challenge ? t.verify : t.sendCode}<ArrowRight size={18}/></button>
        {challenge && <div className="login-actions"><button type="button" className="text-button" disabled={wait > 0 || busy} onClick={request}>{t.resend}{wait > 0 ? ` (${formatResendWait(wait, lang)})` : ''}</button><button type="button" className="text-button" onClick={() => { setChallenge(''); setError(''); setDemoCode(''); }}>{t.changeEmail}</button></div>}
      </form><div className="privacy"><ShieldCheck size={16}/><p>{t.privacy}</p></div>
      {demo && !challenge && <div className="demo-accounts"><h3>{t.demoAccounts}</h3>{([[t.family, 'familia@example.test'], [t.emptyFamily, 'semreuniao@example.test']]).map(([label, address]) => <button key={address} type="button" onClick={() => setEmail(address)}><span>{label}<small>{address}</small></span><ChevronRight size={16}/></button>)}</div>}
      <Link className="access-link" href="/admin">{t.adminLink}<ArrowRight size={14}/></Link>
    </section></div>;
}

const STAFF_SESSION_FILTERS = [
  { value: 'MWM', session: 'MWM', campus: 'Park Way' },
  { value: 'MWA', session: 'MWA', campus: 'Park Way' },
  { value: 'TTHM', session: 'TTHM', campus: 'Park Way' },
  { value: 'TTHA', session: 'TTHA', campus: 'Park Way' },
  { value: 'IATE:TTHM', session: 'TTHM', campus: 'IATE' },
  { value: 'IATE:TTHA', session: 'TTHA', campus: 'IATE' },
] as const;
const STAFF_CAMPUSES = ['Park Way', 'IATE'] as const;

function Meetings({ data, t, lang, manage, refresh }: { data: Bootstrap; t: Dictionary; lang: Lang; manage: (action: Action, m: MeetingView) => void; refresh: () => Promise<void> }) {
  const [detailId, setDetailId] = useState<string | null>(null);
  const [view, setView] = useState<'agenda' | 'completed' | 'requests'>('agenda');
  const [filters, setFilters] = useState({ search: '', teacher: '', date: '', session: '', campus: '', format: '', status: '' }), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const [serverTime, setServerTime] = useState(data.serverNow);
  useEffect(() => {
    if (!data.serverNow) return;
    const received = performance.now(), baseline = +new Date(data.serverNow);
    const tick = () => setServerTime(new Date(baseline + performance.now() - received).toISOString());
    tick(); const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, [data.serverNow]);
  const meetings = (data.meetings ?? []).filter(m => m.status === 'active' || m.status === 'cancelled'), students = data.students ?? [], teachers = data.teachers ?? [];
  const staff = data.actor!.role !== 'guardian';
  const isCompleted = (meeting: MeetingView) => staff && !!serverTime && hasMeetingEnded(meeting, new Date(serverTime));
  const requestMeetings = (data.meetings ?? []).filter(meeting => !!meeting.onlineRequest);
  const views: (typeof view)[] = data.actor!.role === 'admin' ? ['agenda', 'completed', 'requests'] : ['agenda', 'completed'];
  const selectView = (next: typeof view) => { setView(next); setDetailId(null); setFilters(previous => ({ ...previous, status: '' })); };
  const meetingTeacherIds = new Set([...meetings, ...requestMeetings].flatMap(meeting => meeting.participantTeacherIds ?? [meeting.teacherId]));
  const meetingTeachers = teachers.filter(teacher => meetingTeacherIds.has(teacher.id));
  const detail = staff ? meetings.find(m => m.id === detailId) : undefined;
  const startManage = (action: Action, meeting: MeetingView) => { setDetailId(null); manage(action, meeting); };
  const matchesFilters = (m: MeetingView, requested = false) => {
    const student = students.find(student => student.id === m.studentId), request = requested ? m.onlineRequest : undefined;
    const campus = m.campus ?? student?.campus, contact = request?.contact ?? m.contact;
    const selectedSession = STAFF_SESSION_FILTERS.find(option => option.value === filters.session);
    return (!filters.search || `${student?.name ?? ''} ${contact?.name ?? ''}`.toLocaleLowerCase().includes(filters.search.toLocaleLowerCase()))
      && (!filters.teacher || (m.participantTeacherIds ?? [m.teacherId]).includes(filters.teacher))
      && (!filters.date || dateKey(request?.start ?? m.start) === filters.date)
      && (!selectedSession || student?.session === selectedSession.session && campus === selectedSession.campus)
      && (!filters.campus || campus === filters.campus)
      && (!filters.format || (request ? request.format ?? 'online' : m.format) === filters.format);
  };
  const matchingMeetings = meetings.filter(meeting => matchesFilters(meeting));
  const groups = {
    agenda: matchingMeetings.filter(meeting => !isCompleted(meeting) && (!filters.status || meeting.status === filters.status)),
    completed: matchingMeetings.filter(isCompleted),
    requests: requestMeetings.filter(meeting => matchesFilters(meeting, true))
  };
  const filtered = (view === 'completed' ? groups.completed : groups.agenda).sort((a, b) => staff && view === 'completed' ? +new Date(b.end) - +new Date(a.end) : +new Date(a.start) - +new Date(b.start));
  const visibleCount = groups[view].length;
  const viewLabel = (item: typeof view) => item === 'agenda' ? t.meetingAgenda : item === 'completed' ? t.completedMeetings : t.meetingRequests;
  const set = (key: keyof typeof filters, value: string) => setFilters(f => {
    if (key === 'session') {
      const selected = STAFF_SESSION_FILTERS.find(option => option.value === value);
      return { ...f, session: value, campus: selected?.campus ?? f.campus };
    }
    if (key === 'campus') {
      const selected = STAFF_SESSION_FILTERS.find(option => option.value === f.session);
      return { ...f, campus: value, session: selected && selected.campus !== value ? '' : f.session };
    }
    return { ...f, [key]: value };
  });
  const reconcile = async (id: string) => { setBusy(true); setError(''); try { await api('/api/ptsc/reconcile', { meetingId: id }); await refresh(); } catch (e) { setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); } finally { setBusy(false); } };
  const renderCard = (m: MeetingView) => {
    const student = students.find(s => s.id === m.studentId), teacher = { name: joinTeacherNames(m.participantTeacherNames ?? teachers.filter(t => (m.participantTeacherIds ?? [m.teacherId]).includes(t.id)).map(t => t.name), lang) };
    const allowed = m.canManage && !!serverTime && canManage(data.actor!.role, m.start, new Date(serverTime));
    return <article className={`meeting-card card ${m.status === 'cancelled' ? 'is-cancelled' : ''}`} key={m.id}><div className="meeting-top"><div className="student-initial" aria-hidden="true">{student?.name.split(' ').slice(0, 2).map(n => n[0]).join('')}</div><div><span className="eyebrow">{m.campus ?? student?.campus} · {student?.session}</span><h3>{student?.name}</h3></div><span className={`badge ${m.status}`}>{m.status === 'active' ? <Check size={12}/> : null}{isCompleted(m) ? t.completedMeeting : m.status === 'active' ? t.scheduled : t.cancelled}</span></div>
      <div className="meeting-time"><div className="date-tile"><span>{displayDate(m.start, lang, { month: 'short', day: undefined })}</span><strong>{displayDate(m.start, lang, { day: '2-digit', month: undefined })}</strong></div><div><strong>{displayDate(m.start, lang, { weekday: 'long', month: undefined, day: undefined })}</strong><p><Clock3 size={15}/>{displayTime(m.start)} – {displayTime(m.end)}</p></div></div>
      <div className="meeting-detail"><span><HeartHandshake size={16}/>{teacher?.name}</span><span>{m.format === 'online' ? <Video size={16}/> : <MapPin size={16}/>} {t[m.format]}{m.format === 'in_person' ? ` · ${(approvedInPersonVenue(m.venueCampus ?? m.campus ?? student?.campus) ?? MEETING_VENUE_PENDING)[lang]}` : ''}</span></div>
      {m.status === 'active' && m.format === 'online' && (m.meetUrl ? <a className="meet-link" href={m.meetUrl} target="_blank" rel="noreferrer">Google Meet <ArrowRight size={15}/></a> : <p className="small-note">{t.meetPending}</p>)}
      {m.contact && data.actor!.role === 'admin' && <p className="contact-detail">{m.contact.name}<br/>{m.contact.email} · {maskPhone(m.contact.phone)}</p>}
      {!canScheduleStudent(student) && <p className="notice info small">{t.bookingScope}</p>}
      {m.reason && <p className="small-note">{t.reason}: {m.reason}</p>}
      {m.status === 'active' && data.actor!.role !== 'teacher' && <><div className="meeting-actions"><button className="button secondary" disabled={!allowed || !data.writesEnabled || !canScheduleStudent(student)} onClick={() => startManage('reschedule', m)}>{t.reschedule}</button><button className="button secondary" disabled={!allowed || !data.writesEnabled || !canScheduleStudent(student)} onClick={() => startManage('format', m)}>{t.format}</button><button className="text-button danger-text" disabled={!allowed || !data.writesEnabled} onClick={() => startManage('cancel', m)}>{t.cancel}</button></div>{!allowed && <p className="locked-note">{t.locked}</p>}</>}
      {data.actor!.role === 'admin' && m.deliveries && m.deliveries.length > 0 && <details className="operation-details"><summary>{t.integrationStatus}</summary><DeliveryStatus calendar={m.calendarState} deliveries={m.deliveries} t={t}/>{data.demo && <details className="demo-messages"><summary>{t.messagesPanel} · {t.demoState}</summary>{m.deliveries.map(d => <div key={d.id}><strong>{d.recipient === 'guardian' ? t.guardian : d.recipient === 'teacher' ? t.teacher : t.admin} · {d.channel} · {d.language.toUpperCase()}</strong><pre>{d.text}</pre></div>)}</details>}<p className="small-note">{t.reconciliationHint}</p><button className="button secondary" disabled={busy} onClick={() => reconcile(m.id)}>{t.reconcile}</button></details>}
    </article>;
  };
  return <section className="meetings-section"><div className="section-heading"><h2>{staff ? view === 'agenda' ? t.allMeetings : viewLabel(view) : t.meetings} <span className="count">{staff ? visibleCount : meetings.filter(m => m.status === 'active').length}</span></h2><button className="text-button" onClick={refresh}><RefreshCw size={15}/>{t.refresh}</button></div>{error && <Alert code={error} lang={lang}/>}
    {staff && <div className="meeting-tabs" role="tablist" aria-label={t.meetingViews}>{views.map((item, index) => <button key={item} id={`meeting-tab-${item}`} type="button" role="tab" aria-selected={view === item} aria-controls="meeting-list" tabIndex={view === item ? 0 : -1} onClick={() => selectView(item)} onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? views.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : views.length - 1)) % views.length;
      selectView(views[nextIndex]);
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
    }}>{viewLabel(item)}<span className="count">{groups[item].length}</span></button>)}</div>}
    {staff && <div className="filters card"><label className="field search-filter"><span>{t.search}</span><input value={filters.search} onChange={e => set('search', e.target.value)}/></label><label className="field teacher-filter"><span>{t.teacherLabel}</span><select value={filters.teacher} onChange={e => set('teacher', e.target.value)}><option value="">{t.all}</option>{meetingTeachers.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label><label className="field date-filter"><span>{t.date}</span><input type="date" value={filters.date} onChange={e => set('date', e.target.value)}/></label>{(['session', 'campus', 'format', 'status'] as const).filter(key => key !== 'status' || view === 'agenda').map(key => <label className="field" key={key}><span>{key === 'format' ? t.modality : t[key]}</span><select value={filters[key]} onChange={e => set(key, e.target.value)}><option value="">{t.all}</option>{(key === 'session' ? STAFF_SESSION_FILTERS.map(option => ({ value: option.value, label: `${option.session} · ${option.campus}` })) : key === 'campus' ? STAFF_CAMPUSES.map(campus => ({ value: campus, label: campus })) : key === 'format' ? ['in_person', 'online'].map(value => ({ value, label: t[value as 'in_person' | 'online'] })) : ['active', 'cancelled'].map(value => ({ value, label: value === 'active' ? t.scheduled : t.cancelled }))).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>)}<button className="text-button" onClick={() => setFilters({ search: '', teacher: '', date: '', session: '', campus: '', format: '', status: '' })}>{t.clear}</button><p className="small-note">{visibleCount} {view === 'requests' ? t.requestCount : t.count}</p></div>}
    {staff ? <div id="meeting-list" role="tabpanel" aria-labelledby={`meeting-tab-${view}`}>{view === 'requests' ? <OnlineRequestsPanel data={data} t={t} lang={lang} refresh={refresh} requestMeetings={groups.requests} embedded/> : <div className="meeting-list">{filtered.map(m => {
      const student = students.find(s => s.id === m.studentId), teacher = { name: joinTeacherNames(m.participantTeacherNames ?? teachers.filter(t => (m.participantTeacherIds ?? [m.teacherId]).includes(t.id)).map(t => t.name), lang) };
      return <article key={m.id} className={`meeting-row card ${m.status === 'cancelled' ? 'is-cancelled' : ''}`}>
        <button type="button" className="meeting-row-open" aria-haspopup="dialog" aria-label={`${t.viewDetails}: ${student?.name} · ${m.campus ?? student?.campus} · ${displayDate(m.start, lang)} · ${displayTime(m.start)}`} onClick={() => setDetailId(m.id)}>
          <span className="row-student"><span className="eyebrow">{m.campus ?? student?.campus} · {student?.session}</span><strong>{student?.name}</strong></span>
          <span className="row-field"><small>{t.teacherLabel}</small><span>{teacher?.name}</span></span>
          <span className="row-field"><span>{displayDate(m.start, lang)}</span><strong>{displayTime(m.start)} – {displayTime(m.end)}</strong></span>
          <span className="row-field"><span>{m.format === 'online' ? <Video size={15}/> : <MapPin size={15}/>} {t[m.format]}</span><small>{m.format === 'in_person' ? (approvedInPersonVenue(m.venueCampus ?? m.campus ?? student?.campus) ?? MEETING_VENUE_PENDING)[lang] : m.meetUrl ? 'Google Meet' : t.meetPending}</small></span>
          {m.contact && data.actor!.role === 'admin' && <span className="row-field row-contact"><span>{m.contact.name}</span><small>{m.contact.email}</small><small>{maskPhone(m.contact.phone)}</small></span>}
          <span className="row-state"><span className={`badge ${m.status}`}>{m.status === 'active' && <Check size={12}/>} {isCompleted(m) ? t.completedMeeting : m.status === 'active' ? t.scheduled : t.cancelled}</span><span className="row-details-label">{t.viewDetails}<ChevronRight size={15}/></span></span>
        </button>
      </article>;
    })}{!filtered.length && <div className="empty card"><CalendarDays size={36}/><p>{t.noResults}</p></div>}</div>}</div> : <div className="meeting-grid">{students.map(s => {
      const active = meetings.find(m => m.studentId === s.id && m.status === 'active');
      return active ? renderCard(active) : <article className="card empty-student" key={s.id}><div className="meeting-top"><div className="student-initial" aria-hidden="true">{s.name[0]}</div><div><span className="eyebrow">{s.campus} · {s.session}</span><h3>{s.name}</h3></div></div><div className="empty"><CalendarDays size={36}/><h3>{t.noMeeting}</h3><p>{t.emptyDescription}</p><button className="button primary" onClick={() => manage('book', { studentId: s.id } as MeetingView)}>{data.writesEnabled === false ? t.viewSchedules : t.book}<ArrowRight size={16}/></button></div></article>;
    })}{!students.length && <div className="card empty"><CalendarDays size={36}/><h3>{t.noMeeting}</h3><p>{data.writesEnabled === false ? t.consultationHint : t.noLink}</p><button className="button primary" onClick={() => manage('book', { studentId: '' } as MeetingView)}>{data.writesEnabled === false ? t.viewSchedules : t.book}</button></div>}</div>}
    {detail && <Modal title={t.meetingDetails} closeLabel={t.close} onClose={() => setDetailId(null)}><div className="meeting-detail-dialog">{renderCard(detail)}</div></Modal>}
    {!staff && meetings.some(m => m.status === 'cancelled') && <details className="history"><summary>{t.cancelHistory}</summary><div className="meeting-grid">{meetings.filter(m => m.status === 'cancelled').map(renderCard)}</div></details>}
    {data.actor!.role === 'teacher' && <details className="card own-slots"><summary>{t.ownSlots}</summary><div className="slot-list">{data.slots?.filter(s => s.enabled).map(s => <div key={s.id}><span>{displayDate(s.start, lang)} · {displayTime(s.start)}</span><span>{s.formats.map(f => t[f]).join(' / ')}{s.formats.includes('in_person') ? ` · ${(approvedInPersonVenue(s.inPersonCampus ?? 'Park Way') ?? MEETING_VENUE_PENDING)[lang]}` : ''}{meetings.some(m => m.status === 'active' && conflictsWithBreak(m, s)) ? ` · ${t.occupied}` : ''}</span></div>)}</div></details>}
    <p className="timezone"><Globe2 size={14}/>{t.timezone}</p>
  </section>;
}
