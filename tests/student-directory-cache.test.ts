import { afterEach, describe, expect, it, vi } from 'vitest';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { StudentDirectoryCache } from '@/lib/integrations/student-directory-cache';
import { STUDENT_SEARCH } from '@/lib/domain/student-search-query';
import { findSchedulingStudents } from '@/lib/domain/access';
import { demoFixture } from '@/lib/demo/repository';
import { encodeRecord } from '@/lib/integrations/monday-record';
import { DomainError, type Actor, type StudentDirectory } from '@/lib/domain/model';
import example from '../docs/monday-schema.example.json';

const actor: Actor = { email: 'family@example.test', role: 'guardian', sessionId: 'test' };
type Item = Awaited<ReturnType<MondayClient['items']>>[number];
function setup() {
  const config = mondayConfigSchema.parse(example); config.studentBoards = config.studentBoards.slice(0, 6); config.coTeachingRules = [];
  const client = new MondayClient('test-only', 'TEST_VERSION');
  const cells = (values: Record<string, string>) => Object.entries(values).map(([id, text]) => ({ id, text, value: null }));
  const teacher = (id: string) => ({ id, name: `Teacher ${id}`, column_values: cells({ [config.teacher.email]: `${id}@example.test`, [config.teacher.whatsappConsent]: 'false' }) });
  const directory = [teacher('main'), teacher('assistant')], students = config.studentBoards.map((board, i) => ({ id: `student-${i}`, name: `Pedro Exemplo ${i}`, column_values: cells({ [config.student.teacherId]: 'main', [config.student.guardianEmails]: 'private@example.test', assistant: 'assistant' }) }));
  const meetings: Item[] = [];
  const read = async (board: string) => board === config.teachersBoard ? directory : board === config.ptscsBoard ? meetings : board === config.availabilityBoard ? [] : students.filter((_, i) => config.studentBoards[i].id === board);
  const items = vi.spyOn(client, 'items').mockImplementation(read);
  const repo = new MondayApiRepository(client, config);
  return { repo, config, items, students, directory, meetings, read };
}
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

describe('bounded Monday academic cache, with fresh ownership', () => {
  it('reuses the adapter and reduces nine full reads to eight cold and one warm read across both campuses without guardian contacts or availability', async () => {
    const { repo, config, items } = setup();
    await repo.snapshot(); expect(items).toHaveBeenCalledTimes(9);
    items.mockClear(); const first = await repo.searchSnapshot(); expect(items).toHaveBeenCalledTimes(8);
    expect(first.students).toHaveLength(6);
    expect(first.students.every(s => ['Park Way', 'IATE'].includes(s.campus) && s.teacherId === 'main' && !s.guardianEmails.length)).toBe(true);
    expect(first.teachers.every(t => Object.keys(t).sort().join(',') === 'id,name')).toBe(true);
    expect(items.mock.calls.some(([board]) => board === config.availabilityBoard)).toBe(false);
    for (const [, fields] of items.mock.calls) expect(fields).not.toContain(config.student.guardianEmails);
    items.mockClear(); await repo.searchSnapshot(); expect(items.mock.calls).toEqual([[config.ptscsBoard, config.recordColumns]]);
  });
  it('immediately filters a newly booked student for another owner even with a warm directory', async () => {
    const { repo, config, meetings } = setup();
    expect(findSchedulingStudents(actor, await repo.searchSnapshot(), 'Ped')).toHaveLength(6);
    const meeting = { ...demoFixture().meetings[0], studentId: 'student-0', ownerEmail: 'another@example.test' };
    const values = encodeRecord(meeting, config.recordColumns);
    meetings.push({ id: 'new-official-id', name: 'Private meeting', column_values: config.recordColumns.map(id => ({ id, text: values[id].text, value: null })) });
    const warm = await repo.searchSnapshot();
    expect(warm.meetings[0]).toEqual({ studentId: meeting.studentId, ownerEmail: meeting.ownerEmail, status: meeting.status });
    expect(findSchedulingStudents(actor, warm, 'Ped').some(s => s.id === 'student-0')).toBe(false);
  });
  it('expires the catalog at thirty seconds and keeps ordinary snapshots uncached for selection/commit validation', async () => {
    vi.useFakeTimers(); const { repo, config, students, items } = setup();
    expect((await repo.searchSnapshot()).students[0].teacherId).toBe('main');
    students[0].column_values.find(c => c.id === config.student.teacherId)!.text = 'assistant';
    expect((await repo.searchSnapshot()).students[0].teacherId).toBe('main');
    expect((await repo.snapshot()).students[0].teacherId).toBe('assistant');
    vi.advanceTimersByTime(STUDENT_SEARCH.directoryTtlMs);
    items.mockClear(); expect((await repo.searchSnapshot()).students[0].teacherId).toBe('assistant');
    expect(items).toHaveBeenCalledTimes(8);
  });
  it('deduplicates concurrent catalog refreshes while reading booking ownership separately for each request', async () => {
    const { repo, config, items, read } = setup();
    let release!: () => void; const gate = new Promise<void>(resolve => { release = resolve; });
    items.mockImplementation(async board => { if (board === config.studentBoards[0].id) await gate; return read(board); });
    const calls = [repo.searchSnapshot(), repo.searchSnapshot(), repo.searchSnapshot()];
    release(); await Promise.all(calls);
    expect(items.mock.calls.filter(([board]) => board === config.studentBoards[0].id)).toHaveLength(1);
    expect(items.mock.calls.filter(([board]) => board === config.ptscsBoard)).toHaveLength(3);
  });
  it('never serves expired data on refresh failure or accepts a corrupt current meeting record', async () => {
    vi.useFakeTimers(); const { repo, config, items, read, meetings } = setup();
    await repo.searchSnapshot(); vi.advanceTimersByTime(STUDENT_SEARCH.directoryTtlMs);
    items.mockImplementation(async board => { if (board === config.studentBoards[0].id) throw new DomainError('MONDAY_UNAVAILABLE', 503); return read(board); });
    await expect(repo.searchSnapshot()).rejects.toMatchObject({ code: 'MONDAY_UNAVAILABLE' });
    items.mockImplementation(read); await expect(repo.searchSnapshot()).resolves.toMatchObject({ students: expect.any(Array) });
    meetings.push({ id: 'bad', name: 'Corrupt', column_values: config.recordColumns.map(id => ({ id, text: 'invalid', value: null })) });
    await expect(repo.searchSnapshot()).rejects.toMatchObject({ code: 'MONDAY_SCHEMA' });
  });
  it('preserves the explicitly approved main teacher exception in the same mapping used by full snapshots', async () => {
    const { repo, config, students } = setup();
    config.coTeachingRules = [{ key: 'approved-exception', boardId: config.studentBoards[1].id, groupId: 'cathy', date: '2026-12-04', primaryTeacherId: 'main', secondaryTeacherId: 'assistant', jointOnly: true }];
    const item = students[1] as Item; item.group = { id: 'cathy' };
    item.column_values.find(c => c.id === config.student.teacherId)!.text = 'assistant';
    expect((await repo.searchSnapshot()).students.find(s => s.id === item.id)).toMatchObject({ teacherId: 'main', teachingRule: { key: 'approved-exception', jointOnly: true } });
    expect((await repo.snapshot()).students.find(s => s.id === item.id)).toMatchObject({ teacherId: 'main', teachingRule: { jointOnly: true } });
  });
  it('isolates cached values from caller mutation and does not persist directories outside the process', async () => {
    const cache = new StudentDirectoryCache(), data: StudentDirectory = { students: demoFixture().students, teachers: [] }, load = vi.fn(async () => data);
    (await cache.get(load)).students[0].name = 'Changed by caller';
    expect((await cache.get(load)).students[0].name).toBe('Ana Clara Exemplo'); expect(load).toHaveBeenCalledTimes(1);
    const newProcess = new StudentDirectoryCache(); await newProcess.get(load); expect(load).toHaveBeenCalledTimes(2);
  });
});
