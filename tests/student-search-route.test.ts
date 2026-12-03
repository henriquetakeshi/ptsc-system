import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/ptsc/[action]/route';
import { runtime } from '@/lib/runtime';
import { DemoRepository } from '@/lib/demo/repository';
import { DomainError } from '@/lib/domain/model';

vi.mock('@/lib/runtime', () => ({ runtime: vi.fn() }));
const session = vi.fn(), rate = vi.fn(), repo = new DemoRepository(), read = vi.spyOn(repo, 'snapshot');
function request(data: unknown, origin = 'http://localhost:3000') {
  return POST(new NextRequest('http://localhost:3000/api/ptsc/students', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(data) }), { params: Promise.resolve({ action: 'students' }) });
}
beforeEach(() => {
  vi.stubEnv('APP_ORIGIN', 'http://localhost:3000'); vi.clearAllMocks();
  session.mockResolvedValue({ email: 'new-family@example.test', role: 'guardian', sessionId: 'test' }); rate.mockResolvedValue(undefined);
  vi.mocked(runtime).mockResolvedValue({ demo: false, repo, auth: { session, rate } } as unknown as Awaited<ReturnType<typeof runtime>>);
});
afterEach(() => vi.unstubAllEnvs());
describe('private student search endpoint', () => {
  it('requires a session and same origin, without reading academic data', async () => {
    session.mockResolvedValueOnce(null); expect((await request({ name: 'Ped' })).status).toBe(401);
    expect((await request({ name: 'Ped' }, 'https://another.example')).status).toBe(403); expect(read).not.toHaveBeenCalled();
  });
  it('rejects teacher access and invalid queries before any repository read', async () => {
    session.mockResolvedValueOnce({ email: 'teacher@example.test', role: 'teacher', teacherId: 'demo-t1', sessionId: 't' });
    expect((await request({ name: 'Ped' })).status).toBe(403);
    expect((await request({ name: 'Pe' })).status).toBe(422); expect((await request({ name: '   ' })).status).toBe(422); expect(read).not.toHaveBeenCalled();
  });
  it('keeps the array contract, minimal DTO, explicit input and private/no-store responses', async () => {
    const response = await request({ name: 'pEd' });
    expect(response.status).toBe(200); expect(response.headers.get('Cache-Control')).toBe('no-store, private');
    const rows = await response.json(); expect(rows).toHaveLength(1); expect(rows[0].name).toBe('Pedro Exemplo');
    expect(Object.keys(rows[0]).sort()).toEqual(['campus', 'id', 'name', 'session', 'teacherId', 'teacherName'].sort());
    expect(rate.mock.calls.every(([key]) => !key.startsWith('operations:'))).toBe(true);
    expect((await request({ name: 'Ped', page: 2 })).status).toBe(422);
  });
  it('returns a search-specific error and Retry-After on rate limiting', async () => {
    rate.mockRejectedValueOnce(new DomainError('RATE_LIMIT', 429)); const response = await request({ name: 'Ped' });
    expect(response.status).toBe(429); expect(response.headers.get('Retry-After')).toBe('60');
    expect(await response.json()).toEqual({ error: 'STUDENT_SEARCH_RATE_LIMIT', retryAfter: 60 }); expect(read).not.toHaveBeenCalled();
  });
});
