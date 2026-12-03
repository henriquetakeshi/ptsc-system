import type { Metadata } from 'next';
import { InformationPage } from '@/components/information-page';
import { PUBLIC_SITE_ORIGIN } from '@/lib/information';
export const metadata: Metadata = { title: 'Sobre o PTSC System · Joyful Village', description: 'Como funcionam os encontros PTSC da Joyful Village, o acesso e a integração com Google Calendar e Meet.', robots: { index: true, follow: true }, alternates: { canonical: PUBLIC_SITE_ORIGIN + '/sobre' } };
export default function Page({ searchParams }: { searchParams: Promise<{ lang?: string | string[] }> }) { return <InformationPage document="sobre" searchParams={searchParams}/>; }
