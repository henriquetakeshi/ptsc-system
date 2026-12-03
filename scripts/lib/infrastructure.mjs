/** Only initialize a missing session secret; never rotate an existing credential. */
export function initialSessionSecretEnvironment(original, secret) {
  const expression = /^([\t ]*(?:export[\t ]+)?SESSION_SECRET[\t ]*=[\t ]*)([^\r\n]*)/gm;
  const matches = [...original.matchAll(expression)];
  if (matches.length > 1) throw new Error('DUPLICATE_CONFIGURATION');
  const existing = matches[0]?.[2].trim().replace(/^(['"])(.*)\1$/, '$2').trim() ?? '';
  if (existing) {
    if (existing.length < 32) throw new Error('EXISTING_SECRET_WEAK');
    return { content: original, created: false };
  }
  if (!/^[A-Za-z0-9_-]{64}$/.test(secret)) throw new Error('INVALID_INITIAL_SECRET');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const content = matches.length ? original.replace(expression, (_match, prefix) => prefix + secret) : original + (original && !original.endsWith('\n') ? newline : '') + `SESSION_SECRET=${secret}${newline}`;
  return { content, created: true };
}

function httpsEndpoint(value, originOnly = false) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash && (!originOnly || url.origin === value);
  } catch { return false; }
}

/** Offline, sanitized configuration status. Never return actual URLs, secrets or addresses. */
export function infrastructureStatus(env) {
  const backend = env.COORDINATION_BACKEND ?? 'redis';
  const required = [...(backend === 'postgres' ? ['PTSC_COORD_DATABASE_URL'] : ['REDIS_REST_URL', 'REDIS_REST_TOKEN']), 'SESSION_SECRET', 'APP_ORIGIN', 'MONDAY_API_TOKEN', 'MONDAY_API_VERSION', 'MONDAY_SCHEMA_JSON', 'RESEND_API_KEY', 'EMAIL_FROM', 'STAFF_ADMIN_PASSWORD_HASH', 'STAFF_TEACHER_PASSWORD_HASH'];
  const checks = Object.fromEntries(required.map(key => [key, !env[key]?.trim() ? 'missing' : 'present']));
  if (checks.SESSION_SECRET === 'present') checks.SESSION_SECRET = env.SESSION_SECRET.length >= 32 ? 'valid_length' : 'invalid';
  if (checks.REDIS_REST_URL === 'present') checks.REDIS_REST_URL = httpsEndpoint(env.REDIS_REST_URL) ? 'valid_https' : 'invalid';
  if (checks.REDIS_REST_TOKEN === 'present' && /[\r\n]/.test(env.REDIS_REST_TOKEN)) checks.REDIS_REST_TOKEN = 'invalid';
  if (checks.APP_ORIGIN === 'present') checks.APP_ORIGIN = httpsEndpoint(env.APP_ORIGIN, true) ? 'valid_https_origin' : 'invalid';
  checks.COORDINATION_BACKEND = ['redis', 'postgres'].includes(backend) ? 'valid' : 'invalid';
  if (checks.PTSC_COORD_DATABASE_URL === 'present') {
    try { const url = new URL(env.PTSC_COORD_DATABASE_URL); checks.PTSC_COORD_DATABASE_URL = ['postgres:', 'postgresql:'].includes(url.protocol) && url.hostname.endsWith('.neon.tech') && ['require', 'verify-full'].includes(url.searchParams.get('sslmode')) ? 'valid_primary_tls' : 'invalid'; }
    catch { checks.PTSC_COORD_DATABASE_URL = 'invalid'; }
  }
  const blockers = Object.entries(checks).filter(([, value]) => value === 'missing' || value === 'invalid').map(([key]) => key);
  const count = value => new Set((value ?? '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)).size;
  return {
    configurationReady: blockers.length === 0, checks, blockers,
    staffEmailCounts: { admin: count(env.AUTHORIZED_ADMIN_EMAILS), teacher: count(env.AUTHORIZED_TEACHER_EMAILS) },
    demoActive: env.DEMO_MODE === 'true',
    redisCoordinationApproved: env.REDIS_COORDINATION_APPROVED === 'true',
    coordinationBackend: backend, postgresCoordinationApproved: env.POSTGRES_COORDINATION_APPROVED === 'true',
    productionWritesEnabled: env.PRODUCTION_WRITES_ENABLED === 'true',
    liveRedisVerified: false, distributedRecoveryApproved: false,
    networkCalls: 0, writesPerformed: false,
    note: 'Configuration status only. Connectivity, provider consistency/failover, coordination and deployment still require separate verification.'
  };
}
