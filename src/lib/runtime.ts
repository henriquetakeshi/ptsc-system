import 'server-only';
import { randomBytes } from 'node:crypto';
import { AuthService } from './auth/auth';
import { MemoryStore, RedisRestStore } from './auth/store';
import { DomainError, type CalendarService, type Repository } from './domain/model';
import { SchedulingService } from './domain/scheduling';
import { DemoCalendar, DemoMessages } from './integrations/demo';
import { MemoryLockProvider, RedisLockProvider } from './integrations/locks';
import { mondayConfigSchema, MondayApiRepository, MondayClient } from './integrations/monday';
import { GoogleCalendarService } from './integrations/calendar';
import { UnconfiguredMessages, WhatsAppGateway } from './integrations/messages';
import { ResendMessages } from './integrations/resend';
import { SlotHolds } from './integrations/slot-holds';
import { hashStaffPassword, validStaffPasswordHash } from './auth/staff-password';
import { resolveStaffIdentity } from './auth/staff-authorization';
import { NeonCoordinationDatabase, PostgresStore, PostgresLockProvider, PostgresEmailRate } from './integrations/postgres';
import { WhatsBoardDraftOutbox } from './integrations/whatsboard-outbox';
import { MeetMaintenance } from './domain/meet-maintenance';
const list = (value: string | undefined) => (value ?? '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
async function createRuntime() {
  const demo = process.env.DEMO_MODE === 'true' || !process.env.DEMO_MODE && process.env.NODE_ENV === 'development';
  if (demo && process.env.NODE_ENV === 'production') throw new DomainError('DEMO_PRODUCTION_BLOCKED', 503);
  const env = process.env;
  const coordinationBackend = env.COORDINATION_BACKEND ?? 'redis';
  if (!['redis', 'postgres'].includes(coordinationBackend)) throw new DomainError('CONFIGURATION', 503);
  if (!demo) {
    const required = ['MONDAY_API_TOKEN', 'MONDAY_API_VERSION', 'MONDAY_SCHEMA_JSON', 'SESSION_SECRET', 'APP_ORIGIN', 'RESEND_API_KEY', 'EMAIL_FROM', 'STAFF_ADMIN_PASSWORD_HASH', 'STAFF_TEACHER_PASSWORD_HASH', ...(coordinationBackend === 'postgres' ? ['PTSC_COORD_DATABASE_URL'] : ['REDIS_REST_URL', 'REDIS_REST_TOKEN'])];
    if (required.some(key => !env[key]) || env.SESSION_SECRET!.length < 32 || !env.APP_ORIGIN!.startsWith('https://')) throw new DomainError('CONFIGURATION', 503);
    if (!validStaffPasswordHash(env.STAFF_ADMIN_PASSWORD_HASH) || !validStaffPasswordHash(env.STAFF_TEACHER_PASSWORD_HASH)) throw new DomainError('CONFIGURATION', 503);
  }
  const database = !demo && coordinationBackend === 'postgres' ? new NeonCoordinationDatabase(env.PTSC_COORD_DATABASE_URL!) : undefined;
  const store = demo ? new MemoryStore() : database ? new PostgresStore(database) : new RedisRestStore(env.REDIS_REST_URL!, env.REDIS_REST_TOKEN!);
  const locks = demo ? new MemoryLockProvider() : database ? new PostgresLockProvider(database) : new RedisLockProvider(store);
  const admins = demo ? ['admin@example.test'] : list(env.AUTHORIZED_ADMIN_EMAILS);
  const teacherEmails = demo ? ['teacher.clara@example.test', 'teacher.oliver@example.test'] : list(env.AUTHORIZED_TEACHER_EMAILS);
  let repo: Repository;
  if (demo) { const { DemoRepository } = await import('./demo/repository'); repo = new DemoRepository(); }
  else {
    const parsed = mondayConfigSchema.safeParse(JSON.parse(env.MONDAY_SCHEMA_JSON!));
    if (!parsed.success) throw new DomainError('MONDAY_SCHEMA', 503);
    repo = new MondayApiRepository(new MondayClient(env.MONDAY_API_TOKEN!, env.MONDAY_API_VERSION!), parsed.data);
  }
  const email = demo ? new DemoMessages() : new ResendMessages(env.RESEND_API_KEY!, env.EMAIL_FROM!, database ? new PostgresEmailRate(database).wait : undefined);
  const whatsappTransport = env.WHATSAPP_TRANSPORT ?? (env.WHATSAPP_GATEWAY_URL ? 'gateway' : 'unconfigured');
  if (!['unconfigured', 'gateway', 'whatsboard_draft'].includes(whatsappTransport)) throw new DomainError('CONFIGURATION', 503);
  const whatsapp = demo ? new DemoMessages() : whatsappTransport === 'whatsboard_draft'
    ? new WhatsBoardDraftOutbox(new MondayClient(env.MONDAY_API_TOKEN!, env.MONDAY_API_VERSION!), locks)
    : whatsappTransport === 'gateway' && env.WHATSAPP_GATEWAY_URL && env.WHATSAPP_API_TOKEN && env.WHATSAPP_SENDER_ID && env.WHATSAPP_TEMPLATE_PT && env.WHATSAPP_TEMPLATE_EN
      ? new WhatsAppGateway(env.WHATSAPP_GATEWAY_URL, env.WHATSAPP_API_TOKEN, env.WHATSAPP_SENDER_ID, env.WHATSAPP_TEMPLATE_PT, env.WHATSAPP_TEMPLATE_EN) : new UnconfiguredMessages();
  const calendar: CalendarService = demo ? new DemoCalendar() : env.GOOGLE_CALENDAR_ID && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REFRESH_TOKEN ? new GoogleCalendarService({ calendarId: env.GOOGLE_CALENDAR_ID, clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET, refreshToken: env.GOOGLE_REFRESH_TOKEN }) : { async sync() { throw new DomainError('CALENDAR_UNAVAILABLE', 503); } };
  const sessionSecret = env.SESSION_SECRET || randomBytes(48).toString('hex');
  let staffPasswords;
  if (demo) {
    const { DEMO_STAFF_PASSWORDS } = await import('./demo/staff-accounts');
    staffPasswords = { admin: await hashStaffPassword(DEMO_STAFF_PASSWORDS.admin), teacher: await hashStaffPassword(DEMO_STAFF_PASSWORDS.teacher) };
  } else staffPasswords = { admin: env.STAFF_ADMIN_PASSWORD_HASH!, teacher: env.STAFF_TEACHER_PASSWORD_HASH! };
  const auth = new AuthService(store, sessionSecret, email, async (address, area) => {
    if (area === 'guardian') return { role: 'guardian' };
    return resolveStaffIdentity(address, admins, teacherEmails, async () => (await repo.snapshot()).teachers);
  }, demo, undefined, staffPasswords);
  const scheduling = new SchedulingService(repo, locks, calendar, email, whatsapp, admins, new SlotHolds(store, sessionSecret), undefined, auth.verifyContact);
  const coordinationApproved = database ? env.POSTGRES_COORDINATION_APPROVED === 'true' : env.REDIS_COORDINATION_APPROVED === 'true';
  return { demo, repo, auth, scheduling, meetMaintenance: new MeetMaintenance(repo, locks, calendar), coordinationBackend, whatsappPending: whatsapp instanceof UnconfiguredMessages || whatsapp instanceof WhatsBoardDraftOutbox, writesEnabled: demo || env.PRODUCTION_WRITES_ENABLED === 'true' && coordinationApproved };
}
type Runtime = Awaited<ReturnType<typeof createRuntime>>;
const globalRuntime = globalThis as unknown as { ptscRuntime?: Promise<Runtime> };
export function runtime() {
  globalRuntime.ptscRuntime ??= createRuntime().catch(e => { delete globalRuntime.ptscRuntime; if (e instanceof DomainError) throw e; throw new DomainError('CONFIGURATION', 503); });
  return globalRuntime.ptscRuntime;
}
