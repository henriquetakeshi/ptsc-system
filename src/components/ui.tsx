'use client';
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import Image from 'next/image';
import joyfulVillageLogo from '../../docs/references/jv_logo_red_purple_yellow-removebg-preview.png';
import { errorText, type Dictionary, type Lang } from '@/lib/i18n/dictionaries';
export function Header({ lang, onLang }: { lang: Lang; onLang: (value: Lang) => void }) {
  return <header className="header"><div className="header-inner"><div className="brand"><Image src={joyfulVillageLogo} alt="Joyful Village" className="brand-logo" loading="eager" unoptimized /></div><div className="ptsc-tab">PTSC</div><div className="language" aria-label="Language / Idioma"><button onClick={() => onLang('pt')} aria-pressed={lang === 'pt'}>PT</button><span aria-hidden="true">/</span><button onClick={() => onLang('en')} aria-pressed={lang === 'en'}>EN</button></div></div></header>;
}
export function Alert({ code, lang }: { code: string; lang: Lang }) { return <div className="notice error" role="alert">{errorText(code, lang)}</div>; }
export function Modal({ title, onClose, children, closeLabel }: { title: string; onClose: () => void; children: ReactNode; closeLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current!, trigger = document.activeElement;
    d.showModal();
    return () => { d.close(); if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true }); };
  }, []);
  const cycleFocus = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') return;
    const dialog = event.currentTarget;
    const controls = Array.from(dialog.querySelectorAll<HTMLElement>('button, a[href], input:not([type="hidden"]), select, textarea, summary, [tabindex]')).filter(element => !element.matches(':disabled, [tabindex="-1"]') && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
    event.preventDefault();
    if (!controls.length) { dialog.focus(); return; }
    const current = controls.indexOf(document.activeElement as HTMLElement);
    const next = current === -1 ? event.shiftKey ? controls.length - 1 : 0 : (current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
    controls[next].focus();
  };
  return <dialog ref={ref} tabIndex={-1} className="modal" aria-labelledby={titleId} aria-modal="true" onKeyDown={event => { event.stopPropagation(); cycleFocus(event); }} onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }}><div className="modal-head"><h2 id={titleId}>{title}</h2><button type="button" className="icon-button" onClick={onClose} aria-label={closeLabel}><X size={22} /></button></div>{children}</dialog>;
}
export function FamilyConflictDialog({ t, onClose }: { t: Dictionary; onClose: () => void }) {
  return <Modal title={t.familyConflictTitle} closeLabel={t.close} onClose={onClose}><p className="notice warning" role="alert">{t.familyConflictMessage}</p><div className="wizard-actions"><button type="button" className="button primary" onClick={onClose}>{t.understood}</button></div></Modal>;
}
export function DeliveryStatus({ calendar, deliveries, t }: { calendar?: string; deliveries?: { channel: string; state: string; recipient: string }[]; t: Dictionary }) {
  const label = (state: string) => state === 'demo' ? t.demoState : state === 'sent' ? t.sent : state === 'not_needed' ? t.not_needed : state === 'failed' ? t.failed : state === 'uncertain' ? t.uncertain : state === 'superseded' ? t.superseded : t.pending;
  return <div className="delivery-status"><h3>{t.integrationStatus}</h3>{calendar && <p><span>{t.calendar}</span><strong className="status-text">{label(calendar)}</strong></p>}{deliveries?.map((d, i) => <p key={i}><span>{d.recipient === 'guardian' ? t.guardian : d.recipient === 'teacher' ? t.teacher : t.admin} · {d.channel === 'email' ? t.email : 'WhatsApp'}</span><strong className="status-text">{label(d.state)}</strong></p>)}</div>;
}
