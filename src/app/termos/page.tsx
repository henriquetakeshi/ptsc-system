import type { Metadata } from 'next';
import { InformationPage } from '@/components/information-page';
import { PUBLIC_SITE_ORIGIN } from '@/lib/information';
export const metadata: Metadata = { title: 'Termos de uso do PTSC · Joyful Village', description: 'Acesso, agendamento, alterações e atendimento das PTSCs da Joyful Village.', robots: { index: true, follow: true }, alternates: { canonical: PUBLIC_SITE_ORIGIN + '/termos' } };
export default function Page({ searchParams }: { searchParams: Promise<{ lang?: string | string[] }> }) { return <InformationPage document="termos" searchParams={searchParams}/>; }
