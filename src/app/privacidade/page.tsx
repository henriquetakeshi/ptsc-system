import type { Metadata } from 'next';
import { InformationPage } from '@/components/information-page';
import { PUBLIC_SITE_ORIGIN } from '@/lib/information';
export const metadata: Metadata = { title: 'Privacidade do PTSC · Joyful Village', description: 'Dados pessoais e Google Calendar no PTSC da Joyful Village: uso, serviços envolvidos e contato.', robots: { index: true, follow: true }, alternates: { canonical: PUBLIC_SITE_ORIGIN + '/privacidade' } };
export default function Page({ searchParams }: { searchParams: Promise<{ lang?: string | string[] }> }) { return <InformationPage document="privacidade" searchParams={searchParams}/>; }
