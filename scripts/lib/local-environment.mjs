import { parseEnv } from 'node:util';
import { randomBytes } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';

/** Build a demo-only child environment; never copy project credentials to a process log. */
export function localEnvironment(root, inherited, executable) {
  const env = { ...inherited };
  for (const name of readdirSync(root).filter(name => /^\.env(?:\.|$)/.test(name))) {
    for (const key of Object.keys(parseEnv(readFileSync(join(root, name), 'utf8')))) env[key] = '';
  }
  for (const key of Object.keys(env)) {
    if (/^(VERCEL_|MONDAY_|GOOGLE_|RESEND_|REDIS_|PTSC_COORD_|WHATSAPP_|AUTHORIZED_|STAFF_|GH_|GITHUB_)/.test(key)) env[key] = '';
  }
  Object.assign(env, {
    DEMO_MODE: 'true', PRODUCTION_WRITES_ENABLED: 'false', POSTGRES_COORDINATION_APPROVED: 'false', REDIS_COORDINATION_APPROVED: 'false',
    COORDINATION_BACKEND: 'postgres', WHATSAPP_TRANSPORT: 'unconfigured', TRUST_PROXY: 'false',
    APP_ORIGIN: 'http://127.0.0.1:3000', SESSION_SECRET: randomBytes(48).toString('hex'),
    NEXT_TELEMETRY_DISABLED: '1', VERCEL_TELEMETRY_DISABLED: '1',
    PATH: dirname(executable) + delimiter + (env.PATH || env.Path || '')
  });
  delete env.Path;
  for (const key of ['NODE_ENV', 'VERCEL', 'NODE_OPTIONS', 'NO_COLOR']) delete env[key];
  return env;
}
