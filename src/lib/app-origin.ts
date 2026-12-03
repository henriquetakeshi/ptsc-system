import { DomainError } from './domain/model';

/** Vercel supplies the exact immutable Preview hostname; other environments use APP_ORIGIN. */
export function configuredAppOrigin(env: Record<string, string | undefined> = process.env) {
  if (env.VERCEL !== '1' || env.VERCEL_ENV !== 'preview') return env.APP_ORIGIN;
  const hostname = env.VERCEL_URL;
  if (hostname) {
    try {
      const candidate = new URL(`https://${hostname}`);
      if (candidate.hostname === hostname && hostname.endsWith('.vercel.app') && candidate.origin === `https://${hostname}` && !candidate.username && !candidate.password) return candidate.origin;
    } catch { /* Reject invalid platform configuration below. */ }
  }
  throw new DomainError('CONFIGURATION', 503);
}
