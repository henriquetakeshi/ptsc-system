import { afterEach, describe, expect, it, vi } from 'vitest';
import { findSchedulingStudents } from '@/lib/domain/access';
import { searchSchedulingStudents } from '@/lib/domain/student-search';
import { studentSearchQuery, STUDENT_SEARCH } from '@/lib/domain/student-search-query';
import { fullName } from '@/lib/domain/validation';
import { demoFixture, DemoRepository } from '@/lib/demo/repository';
import { DomainError, type Actor, type StudentSearchSnapshot } from '@/lib/domain/model';
import { MemoryStore } from '@/lib/auth/store';
import { AuthService } from '@/lib/auth/auth';
import { DemoMessages } from '@/lib/integrations/demo';

const guardian: Actor = { email: 'family@example.test', sessionId: 'session-one', role: 'guardian' };
function fixture(): StudentSearchSnapshot {
  const names = ['Pedro Silva', 'Pedro do Amaral', 'Ana Bela Lopes', 'Maria Clara Souza', 'João César', 'Ana Bela Lopes'];
  const data = demoFixture();
  return { students: names.map((name, i) => ({ ...data.students[1], id: String(i), name, teacherId: i === 5 ? 'demo-t1' : 'demo-t2', session: i === 5 ? 'MWA' : 'TTHM', guardianEmails: ['private-family@example.test'] })), teachers: data.teachers, meetings: [] };
}
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe('approved partial student lookup', () => {
  it.each(['', 'P', 'Pe', '   ', '      ', '\tPe', 'Pe\n', '\u200bPe', '\u0301  '])('rejects a short, blank or invisible query %j', value => {
    expect(studentSearchQuery.safeParse(value).success).toBe(false);
    expect(findSchedulingStudents(guardian, fixture(), value)).toEqual([]);
  });
  it.each(['Ped', 'a b', ' Pe', 'Pe ', 'é é'])('accepts three typed characters including spaces: %j', value => {
    expect(studentSearchQuery.safeParse(value).success).toBe(true);
  });
  it.each([
    ['Ped', ['Pedro do Amaral', 'Pedro Silva']], ['Pedro', ['Pedro do Amaral', 'Pedro Silva']],
    ['Amaral', ['Pedro do Amaral']], ['ria Cla', ['Maria Clara Souza']], ['Maria Clara', ['Maria Clara Souza']],
    ['pEdRo', ['Pedro do Amaral', 'Pedro Silva']], ['JOAO CESAR', ['João César']],
    ['a b', ['Ana Bela Lopes', 'Ana Bela Lopes']], ['not-a-student', []]
  ])('matches %j as a normalized substring, with deterministic ordering', (query, names) => {
    expect(findSchedulingStudents(guardian, fixture(), query).map(s => s.name)).toEqual(names);
  });
  it('distinguishes homonyms by academic identity and canonical main teacher without private contacts', () => {
    const rows = findSchedulingStudents(guardian, fixture(), 'Ana');
    expect(rows).toHaveLength(2);
    expect(new Set(rows.map(s => s.teacherId))).toEqual(new Set(['demo-t1', 'demo-t2']));
    for (const row of rows) expect(Object.keys(row).sort()).toEqual(['campus', 'id', 'name', 'session', 'teacherId', 'teacherName'].sort());
    expect(JSON.stringify(rows)).not.toMatch(/private-family|phone|guardianEmails|meetings|ownerEmail|deliveries/);
  });
  it('includes both campuses while excluding other owners’ active bookings, without granting ownership through search', () => {
    const s = fixture(); s.students[0].campus = 'IATE';
    s.meetings.push({ studentId: '1', status: 'active', ownerEmail: 'someone-else@example.test' });
    expect(findSchedulingStudents(guardian, s, 'Ped').map(s => s.id)).toEqual(['0']);
    expect(findSchedulingStudents({ ...guardian, role: 'admin' }, s, 'Ped').map(s => s.id)).toEqual(['1', '0']);
    expect(findSchedulingStudents({ ...guardian, role: 'teacher' }, s, 'Ana')).toEqual([]);
    s.meetings[0].status = 'cancelled';
    expect(findSchedulingStudents(guardian, s, 'Ped').map(s => s.id)).toEqual(['1', '0']);
    s.meetings[0].status = 'active'; s.meetings[0].ownerEmail = guardian.email;
    expect(findSchedulingStudents(guardian, s, 'Ped').map(s => s.id)).toEqual(['1', '0']);
  });
  it('caps results without a pagination/export mechanism or total directory count', () => {
    const s = fixture(); s.students = Array.from({ length: 40 }, (_, i) => ({ ...s.students[0], id: String(i), name: `Pedro Exemplo ${String(i).padStart(2, '0')}` }));
    expect(findSchedulingStudents(guardian, s, 'Ped')).toHaveLength(STUDENT_SEARCH.maxResults);
  });
  it('leaves full-name validation for guardian registration unchanged', () => {
    expect(fullName.safeParse('Pedro').success).toBe(false);
    expect(fullName.safeParse('Pedro do Amaral').success).toBe(true);
  });
});

describe('search abuse controls before any directory read', () => {
  function setup() {
    const repo = new DemoRepository(), store = new MemoryStore();
    const auth = new AuthService(store, 'test-only-search-secret', new DemoMessages(), async () => null, true);
    const read = vi.spyOn(repo, 'snapshot');
    return { repo, store, auth, read, rate: auth.rate.bind(auth) };
  }
  it('rejects malformed requests before reading business data; teachers cannot search', async () => {
    const { repo, read, rate } = setup();
    for (const input of [{ name: 'Pe' }, { name: '   ' }, { name: 123 }, { name: 'Pedro', offset: 20 }, { name: 'x'.repeat(121) }]) await expect(searchSchedulingStudents(guardian, repo, rate, input)).rejects.toMatchObject({ code: 'STUDENT_SEARCH_INVALID', status: 422 });
    await expect(searchSchedulingStudents({ ...guardian, role: 'teacher' }, repo, rate, { name: 'Ped' })).rejects.toMatchObject({ code: 'FORBIDDEN' });
    expect(read).not.toHaveBeenCalled();
  });
  it('shares the account quota across sessions, letter case and application instances', async () => {
    const { repo, store, read, rate } = setup();
    for (let i = 0; i < STUDENT_SEARCH.perMinute; i++) await searchSchedulingStudents({ ...guardian, sessionId: String(i) }, repo, rate, { name: 'Ped' });
    const another = new AuthService(store, 'test-only-search-secret', new DemoMessages(), async () => null, true);
    await expect(searchSchedulingStudents({ ...guardian, email: guardian.email.toUpperCase(), sessionId: 'renewed' }, repo, another.rate.bind(another), { name: 'Ped' })).rejects.toMatchObject({ code: 'STUDENT_SEARCH_RATE_LIMIT', status: 429, retryAfter: 60 });
    expect(read).toHaveBeenCalledTimes(STUDENT_SEARCH.perMinute);
  });
  it('enforces the hourly quota even when minute windows expire', async () => {
    vi.useFakeTimers(); const { repo, read, rate } = setup();
    for (let round = 0; round < 3; round++) {
      for (let n = 0; n < 20; n++) await searchSchedulingStudents(guardian, repo, rate, { name: 'Ped' });
      vi.advanceTimersByTime(61000);
    }
    await expect(searchSchedulingStudents(guardian, repo, rate, { name: 'Ped' })).rejects.toMatchObject({ code: 'STUDENT_SEARCH_RATE_LIMIT', retryAfter: 3600 });
    expect(read).toHaveBeenCalledTimes(60);
  });
  it('applies the shared global cap and fails closed if the quota store is unavailable', async () => {
    const { repo, read, rate } = setup();
    for (let n = 0; n < 600; n++) await searchSchedulingStudents({ ...guardian, email: `account-${Math.floor(n / 20)}@example.test` }, repo, rate, { name: 'Ped' });
    await expect(searchSchedulingStudents({ ...guardian, email: 'another@example.test' }, repo, rate, { name: 'Ped' })).rejects.toMatchObject({ code: 'STUDENT_SEARCH_RATE_LIMIT' });
    await expect(searchSchedulingStudents(guardian, repo, async () => { throw new DomainError('TRANSIENT_UNAVAILABLE', 503); }, { name: 'Ped' })).rejects.toMatchObject({ code: 'TRANSIENT_UNAVAILABLE' });
    expect(read).toHaveBeenCalledTimes(600);
  });
});
