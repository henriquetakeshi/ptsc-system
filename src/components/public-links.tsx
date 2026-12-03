import Link from 'next/link';
import { informationLinks, type InformationLanguage } from '@/lib/information';
export function PublicLinks({ lang = 'pt' }: { lang?: InformationLanguage }) {
  const t = informationLinks[lang], suffix = lang === 'en' ? '?lang=en' : '';
  return <nav className="public-links" aria-label={lang === 'pt' ? 'Informações do serviço' : 'Service information'}>
    <Link href={'/sobre' + suffix}>{t.sobre}</Link><Link href={'/privacidade' + suffix}>{t.privacidade}</Link><Link href={'/termos' + suffix}>{t.termos}</Link>
  </nav>;
}
