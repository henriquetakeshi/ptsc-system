'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronRight, Search } from 'lucide-react';
import { STUDENT_SEARCH, studentSearchQuery } from '@/lib/domain/student-search-query';
import type { Dictionary, Lang } from '@/lib/i18n/dictionaries';
import { api, ApiError, type StudentView } from './types';
import { Alert } from './ui';

export function StudentSearch({ selected, onSelect, onClear, disabled = false, autoFocus = false, t, lang }: {
  selected?: StudentView; onSelect: (student: StudentView) => void; onClear: () => void;
  disabled?: boolean; autoFocus?: boolean; t: Dictionary; lang: Lang;
}) {
  const id = useId(), input = useRef<HTMLInputElement>(null), version = useRef(0), pending = useRef<AbortController | null>(null);
  const [query, setQuery] = useState(selected?.name ?? ''), [active, setActive] = useState(-1), [closed, setClosed] = useState(false);
  const [result, setResult] = useState<{ term: string; rows: StudentView[] | null; loading: boolean; error: string }>({ term: '', rows: null, loading: false, error: '' });
  const [cooldown, setCooldown] = useState(0);
  const valid = studentSearchQuery.safeParse(query).success;
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(0), Math.max(0, cooldown - Date.now()));
    return () => clearTimeout(timer);
  }, [cooldown]);
  useEffect(() => {
    if (!valid || selected || disabled || cooldown > Date.now()) return;
    const controller = new AbortController(), current = ++version.current;
    pending.current = controller;
    const timer = setTimeout(() => {
      setResult({ term: query, rows: null, loading: true, error: '' });
      void api<StudentView[]>('/api/ptsc/students', { name: query }, { signal: controller.signal }).then(rows => {
        if (controller.signal.aborted || version.current !== current) return;
        setResult({ term: query, rows, loading: false, error: '' });
      }).catch(error => {
        if (controller.signal.aborted || version.current !== current) return;
        const code = error instanceof ApiError ? error.code : 'SERVICE_UNAVAILABLE';
        setResult({ term: query, rows: null, loading: false, error: code });
        if (error instanceof ApiError && error.retryAfter) setCooldown(Date.now() + error.retryAfter * 1000);
      });
    }, STUDENT_SEARCH.debounceMs);
    return () => { clearTimeout(timer); controller.abort(); if (pending.current === controller) pending.current = null; };
  }, [query, valid, selected, disabled, cooldown]);
  const rows = !selected && !closed && result.term === query ? result.rows : null;
  const change = (value: string) => {
    version.current++; pending.current?.abort(); setQuery(value); setActive(-1); setClosed(false);
    setResult({ term: value, rows: null, loading: false, error: cooldown > Date.now() ? 'STUDENT_SEARCH_RATE_LIMIT' : '' }); onClear();
  };
  const select = (student: StudentView) => {
    version.current++; pending.current?.abort(); setQuery(student.name); setActive(-1); setClosed(true); onSelect(student);
  };
  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') { event.preventDefault(); if (rows && active >= 0 && rows[active]) select(rows[active]); }
    if (event.key === 'Escape' && rows) { event.preventDefault(); event.stopPropagation(); setClosed(true); setActive(-1); }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && rows?.length) {
      event.preventDefault(); const next = active < 0 ? event.key === 'ArrowDown' ? 0 : rows.length - 1 : (active + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
      setActive(next); document.getElementById(`${id}-option-${next}`)?.scrollIntoView({ block: 'nearest' });
    }
  };
  return <div className="student-search">
    <label className="field" htmlFor={`${id}-input`}><span>{t.studentSearch}</span><span className="student-search-input"><Search size={18} aria-hidden="true"/><input ref={input} id={`${id}-input`} type="search" role="combobox" autoFocus={autoFocus} autoComplete="off" spellCheck={false} maxLength={STUDENT_SEARCH.maxCharacters} value={query} disabled={disabled} onChange={e => change(e.target.value)} onKeyDown={keyDown} aria-autocomplete="list" aria-controls={`${id}-results`} aria-expanded={!!rows?.length} aria-activedescendant={rows?.[active] ? `${id}-option-${active}` : undefined} aria-describedby={`${id}-hint`} /></span></label>
    <p className="small-note" id={`${id}-hint`}>{t.searchHint}</p>
    {selected && <div className="notice info student-selected" data-testid="selected-student"><Check size={18}/><div><strong>{t.studentSelected}: {selected.name}</strong><p>{selected.campus} · {selected.session} · {selected.teacherName || t.teacherPending}</p><button type="button" className="text-button" disabled={disabled} onClick={() => { change(''); input.current?.focus(); }}>{t.changeStudent}</button></div></div>}
    {result.loading && result.term === query && !selected && <p className="small-note" role="status">{t.searchLoading}</p>}
    {result.error && !selected && <Alert code={result.error} lang={lang}/>}
    {rows && <div className="student-search-results"><p className="small-note" role="status">{rows.length ? t.selectStudent : t.notFound}</p><div className="student-results" id={`${id}-results`} role="listbox" aria-label={t.selectStudent}>{rows.map((student, index) => <button type="button" role="option" aria-selected={active === index} id={`${id}-option-${index}`} className={`student-option ${active === index ? 'is-highlighted' : ''}`} key={student.id} onClick={() => select(student)} disabled={disabled}><span><strong>{student.name}</strong><small>{student.campus} · {student.session} · {student.teacherName || t.teacherPending}</small></span><ChevronRight size={20} aria-hidden="true"/></button>)}</div>{rows.length === STUDENT_SEARCH.maxResults && <p className="small-note">{t.refineSearch}</p>}</div>}
  </div>;
}
