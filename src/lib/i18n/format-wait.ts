import type { Lang } from './dictionaries';

export function formatResendWait(seconds: number, lang: Lang) {
  const remaining = Math.max(0, Math.ceil(seconds));
  const inMinutes = remaining > 60;
  return new Intl.NumberFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', {
    style: 'unit', unit: inMinutes ? 'minute' : 'second', unitDisplay: 'long'
  }).format(inMinutes ? Math.ceil(remaining / 60) : remaining);
}
