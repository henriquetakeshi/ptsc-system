import 'server-only';
import type { StudentDirectory } from '../domain/model';
import { STUDENT_SEARCH } from '../domain/student-search-query';

// One bounded process-local entry; never stores guardians, bookings or per-account results.
export class StudentDirectoryCache {
  private entry?: { value: StudentDirectory; expires: number };
  private pending?: Promise<StudentDirectory>;
  async get(load: () => Promise<StudentDirectory>) {
    if (this.entry && this.entry.expires > Date.now()) return structuredClone(this.entry.value);
    this.entry = undefined;
    this.pending ??= load().then(value => {
      this.entry = { value: structuredClone(value), expires: Date.now() + STUDENT_SEARCH.directoryTtlMs };
      return value;
    }).finally(() => { this.pending = undefined; });
    return structuredClone(await this.pending);
  }
}
