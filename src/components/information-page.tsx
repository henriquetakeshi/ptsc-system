import Image from 'next/image';
import Link from 'next/link';
import logo from '../../docs/references/jv_logo_red_purple_yellow-removebg-preview.png';
import { informationLinks, SCHOOL_CONTACT, type InformationDocument, type InformationLanguage } from '@/lib/information';
import { informationContent } from '@/lib/information-content';
import { PublicLinks } from './public-links';

export async function InformationPage({ document, searchParams }: { document: InformationDocument; searchParams: Promise<{ lang?: string | string[] }> }) {
  const params = await searchParams, lang: InformationLanguage = params.lang === 'en' ? 'en' : 'pt';
  const t = informationLinks[lang], content = informationContent[lang][document];
  return <div lang={lang === 'pt' ? 'pt-BR' : 'en'}>
    <a href="#main" className="skip-link">{lang === 'pt' ? 'Ir para o conteúdo' : 'Skip to content'}</a>
    <header className="header"><div className="header-inner info-header">
      <Link href={'/sobre' + (lang === 'en' ? '?lang=en' : '')} className="brand"><Image src={logo} alt="Joyful Village" className="brand-logo" loading="eager" unoptimized /></Link>
      <span className="ptsc-tab">PTSC</span>
      <nav className="language" aria-label={t.language}><Link href={'/' + document} hrefLang="pt-BR" aria-current={lang === 'pt' ? 'page' : undefined}>PT</Link><span aria-hidden="true">/</span><Link href={'/' + document + '?lang=en'} hrefLang="en" aria-current={lang === 'en' ? 'page' : undefined}>EN</Link></nav>
    </div></header>
    <main id="main" className="container info-main">
      <p className="eyebrow">JOYFUL VILLAGE · PTSC</p><h1>{content.title}</h1><p className="info-intro">{content.introduction}</p>
      <div className="info-actions"><Link className="button primary" href="/">{t.portal}</Link><PublicLinks lang={lang}/></div>
      <article className="card info-document">{content.sections.map(section => <section key={section.title}><h2>{section.title}</h2>{section.paragraphs?.map(text => <p key={text}>{text}</p>)}{section.items && <ul>{section.items.map(text => <li key={text}>{text}</li>)}</ul>}</section>)}{document === 'privacidade' && <p className="small-note"><a href="https://developers.google.com/terms/api-services-user-data-policy" rel="noreferrer">Google API Services User Data Policy</a></p>}</article>
      <section className="info-contact"><h2>{t.contact}</h2><a href={'mailto:' + SCHOOL_CONTACT}>{SCHOOL_CONTACT}</a><p className="small-note">{t.updated}</p></section>
    </main>
    <footer className="container footer"><span>Joyful Village · Parent–Teacher–Student Conference</span><PublicLinks lang={lang}/></footer>
  </div>;
}
