import { z } from 'zod';
import { DomainError, type Actor, type Repository } from './model';
import { findSchedulingStudents } from './access';
import { STUDENT_SEARCH, studentSearchQuery } from './student-search-query';

const requestSchema = z.object({ name: studentSearchQuery }).strict();
export type SearchRate = (key: string, limit: number, seconds: number) => Promise<void>;
export async function searchSchedulingStudents(actor: Actor, repo: Repository, rate: SearchRate, input: unknown) {
  if (actor.role !== 'guardian' && actor.role !== 'admin') throw new DomainError('FORBIDDEN', 403);
  // AuthService hashes these account-based keys; terms and names are never recorded here.
  const account = actor.email.trim().toLowerCase();
  for (const [key, limit, seconds] of [
    [`student-search:minute:${account}`, STUDENT_SEARCH.perMinute, 60],
    [`student-search:hour:${account}`, STUDENT_SEARCH.perHour, 3600],
    ['student-search:global', STUDENT_SEARCH.globalPerMinute, 60]
  ] as const) {
    try { await rate(key, limit, seconds); }
    catch (error) {
      if (error instanceof DomainError && error.code === 'RATE_LIMIT') throw new DomainError('STUDENT_SEARCH_RATE_LIMIT', 429, seconds);
      throw error;
    }
  }
  const query = requestSchema.safeParse(input);
  if (!query.success) throw new DomainError('STUDENT_SEARCH_INVALID', 422);
  const snapshot = repo.searchSnapshot ? await repo.searchSnapshot() : await repo.snapshot();
  return findSchedulingStudents(actor, snapshot, query.data.name);
}
