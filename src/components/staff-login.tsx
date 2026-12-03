'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronRight, HeartHandshake, ShieldCheck } from 'lucide-react';
import { DEMO_STAFF_PASSWORDS } from '@/lib/demo/staff-accounts';
import type { Dictionary, Lang } from '@/lib/i18n/dictionaries';
import { api, ApiError } from './types';
import { Alert } from './ui';

export function StaffLogin({ t, lang, demo, onLogin }: { t: Dictionary; lang: Lang; demo: boolean; onLogin: () => Promise<void> }) {
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const login = async () => {
    setBusy(true); setError('');
    try { await api('/api/auth/staff-login', { email, password }); setPassword(''); await onLogin(); }
    catch (e) { setPassword(''); setError(e instanceof ApiError ? e.code : 'SERVICE_UNAVAILABLE'); }
    finally { setBusy(false); }
  };
  return <div className="login-layout"><section className="login-story"><span className="eyebrow">PARENT · TEACHER · STUDENT CONFERENCE</span><div className="story-symbol" aria-hidden="true"><HeartHandshake size={58} strokeWidth={1.3}/><span className="spark">✦</span></div><h1>{t.loginTitle}</h1><p>{t.loginIntro}</p><div className="story-note"><span className="small-line"/>{t.tagline}</div></section>
    <section className="login-card card"><div className="login-icon"><ShieldCheck size={25}/></div><h2>{t.adminLogin}</h2><p className="muted">{t.staffLoginDescription}</p>
      <form onSubmit={e => { e.preventDefault(); void login(); }}>
        {error && <Alert code={error} lang={lang}/>}
        <label className="field"><span>{t.email}</span><input type="email" autoComplete="username" required maxLength={254} placeholder={t.emailPlaceholder} value={email} disabled={busy} onChange={e => setEmail(e.target.value)}/></label>
        <label className="field"><span>{t.password}</span><input type="password" autoComplete="current-password" required maxLength={256} value={password} disabled={busy} onChange={e => setPassword(e.target.value)}/></label>
        <button className="button primary full" disabled={busy}>{busy ? t.loading : t.staffSignIn}<ArrowRight size={18}/></button>
      </form><div className="privacy"><ShieldCheck size={16}/><p>{t.staffPrivacy}</p></div>
      {demo && <div className="demo-accounts"><h3>{t.demoAccounts}</h3>{([{ label: t.admin, address: 'admin@example.test', role: 'admin' }, { label: t.teacher, address: 'teacher.clara@example.test', role: 'teacher' }] as const).map(account => <button key={account.address} type="button" onClick={() => { setEmail(account.address); setPassword(DEMO_STAFF_PASSWORDS[account.role]); setError(''); }}><span>{account.label}<small>{account.address}</small><small>{t.password}: {DEMO_STAFF_PASSWORDS[account.role]}</small></span><ChevronRight size={16}/></button>)}</div>}
      <Link className="access-link" href="/">{t.guardianLink}<ArrowRight size={14}/></Link>
    </section></div>;
}
