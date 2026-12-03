import { type NextRequest } from 'next/server';
import { authorizeMaintenance, pruneExpiredTransient } from '@/lib/maintenance';
import { NeonCoordinationDatabase } from '@/lib/integrations/postgres';
import { DomainError } from '@/lib/domain/model';
import { json, safe } from '@/lib/http';

export async function GET(request: NextRequest) {
  return safe(async () => {
    authorizeMaintenance(request.headers.get('authorization'), process.env.CRON_SECRET);
    if (process.env.COORDINATION_BACKEND !== 'postgres' || !process.env.PTSC_COORD_DATABASE_URL) throw new DomainError('CONFIGURATION', 503);
    const removed = await pruneExpiredTransient(new NeonCoordinationDatabase(process.env.PTSC_COORD_DATABASE_URL));
    console.info('ptsc.maintenance', { removed });
    return json({ ok: true, removed });
  });
}
