'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { en, errorText, pt, type Lang } from '@/lib/i18n/dictionaries';
import { Header } from './ui';
export function StatusPage({ notFound = false, reset }: { notFound?: boolean; reset?: () => void }) {
  const [lang, setLang] = useState<Lang>('pt');
  useEffect(() => { if (localStorage.getItem('ptsc-language') === 'en') setLang('en'); }, []);
  useEffect(() => { document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'; localStorage.setItem('ptsc-language', lang); }, [lang]);
  const t = lang === 'pt' ? pt : en;
  return <><Header lang={lang} onLang={setLang}/><main className="container"><div className="empty card status-page"><h1>{notFound ? '404' : 'PTSC'}</h1><h2>{notFound ? t.pageNotFound : errorText('SERVICE_UNAVAILABLE', lang)}</h2>{reset && <button className="button primary" onClick={reset}>{t.retry}</button>}<Link href="/" className="button secondary">{t.home}</Link></div></main></>;
}
