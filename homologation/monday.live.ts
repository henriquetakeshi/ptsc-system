import { afterEach, expect, it, vi } from 'vitest';
import { mkdir, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { dateKey } from '@/lib/domain/time';

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it('validates live Monday reads without reservations or messages', async () => {
  // Next skips .env.local in test mode. This isolated command deliberately loads the local server environment.
  vi.stubEnv('NODE_ENV', 'development');
  nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
  if (!process.env.MONDAY_API_TOKEN || !process.env.MONDAY_API_VERSION || !process.env.MONDAY_SCHEMA_JSON) throw new Error('Configure MONDAY_API_TOKEN, MONDAY_API_VERSION and MONDAY_SCHEMA_JSON privately.');
  const config = mondayConfigSchema.parse(JSON.parse(process.env.MONDAY_SCHEMA_JSON));
  const request = globalThis.fetch;
  let reads = 0;
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    if (String(input) !== 'https://api.monday.com/v2' || typeof init?.body !== 'string' || !JSON.parse(init.body).query.trim().startsWith('query')) throw new Error('Only Monday GraphQL reads are permitted by this command.');
    reads++;
    return request(input, init);
  });
  const client = new MondayClient(process.env.MONDAY_API_TOKEN, process.env.MONDAY_API_VERSION);
  const teacherSources = await client.query<{ boards: { id: string; columns: { id: string; title: string }[] }[] }>('query($boards:[ID!]!){boards(ids:$boards){id columns{id title}}}', { boards: config.studentBoards.map(b => b.id) });
  for (const board of config.studentBoards) {
    const columnId = (board.student ?? config.student).teacherId;
    expect(teacherSources.boards.find(b => b.id === board.id)?.columns.find(c => c.id === columnId)?.title).toBe(board.campus === 'Park Way' ? 'Main Teacher' : 'Teacher');
  }
  const metadata = await client.query<{ boards: { columns: { id: string; title: string; type: string }[] }[] }>('query($boards:[ID!]!,$columns:[String!]){boards(ids:$boards){columns(ids:$columns){id title type}}}', { boards: [config.ptscsBoard], columns: [config.meeting.meetUrl, config.meeting.time, ...(config.meeting.timeText ? [config.meeting.timeText] : [])] });
  expect(metadata.boards[0]?.columns).toContainEqual({ id: config.meeting.meetUrl, title: 'MEETING LINK', type: 'link' });
  expect(metadata.boards[0]?.columns).toContainEqual({ id: config.meeting.time, title: 'TIME', type: config.meetingTypes.time });
  if (config.meeting.timeText) expect(metadata.boards[0]?.columns).toContainEqual({ id: config.meeting.timeText, title: 'PTSC TIME', type: 'text' });
  if (config.cancelledGroupId) {
    const groups = await client.query<{ boards: { groups: { id: string; title: string }[] }[] }>('query($boards:[ID!]!){boards(ids:$boards){groups{id title}}}', { boards: [config.ptscsBoard] });
    expect(groups.boards[0]?.groups).toContainEqual({ id: config.cancelledGroupId, title: 'Canceladas (histórico)' });
  }
  const repo = new MondayApiRepository(client, config);
  const first = await repo.slots(), snapshot = await repo.snapshot(), second = await repo.slots();
  for (const slot of [...first, ...second]) {
    expect(config.availabilitySchedule.dates.includes(dateKey(slot.start))).toBe(true);
    expect(+new Date(slot.end) - +new Date(slot.start)).toBe(15 * 60000);
  }
  const report = {
    at: new Date().toISOString(), apiVersion: process.env.MONDAY_API_VERSION, reads, mutations: 0,
    students: snapshot.students.length, teacherIdentities: snapshot.teachers.length,
    meetings: snapshot.meetings.length, unassignedStudents: snapshot.students.filter(s => !s.teacherId).length,
    eligibleUnassignedStudents: snapshot.students.filter(s => !s.teacherId).length,
    cancelledGroupVerified: Boolean(config.cancelledGroupId),
    studentsWithoutGuardianLink: snapshot.students.filter(s => !s.guardianEmails.length).length,
    firstReadSlots: first.length, secondReadSlots: second.length, demoRemainsEnabled: process.env.DEMO_MODE === 'true', meetingLinkColumnVerified: true, mainTeacherColumnsVerified: true,
    meetingTimeColumnVerified: true, whatsappTextTimeColumnVerified: Boolean(config.meeting.timeText),
    configuredCoTeachingRules: config.coTeachingRules.length, studentsInExplicitException: snapshot.students.filter(s => s.teachingRule).length,
    coTeachingIdentitiesVerified: config.coTeachingRules.every(r => [r.primaryTeacherId, r.secondaryTeacherId].every(id => snapshot.teachers.some(t => t.id === id)))
  };
  await mkdir('.tmp/monday-homologation', { recursive: true });
  await writeFile('.tmp/monday-homologation/last-read.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
});
