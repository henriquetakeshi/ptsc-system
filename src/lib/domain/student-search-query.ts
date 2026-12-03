import { z } from 'zod';
import { searchName } from './validation';

export const STUDENT_SEARCH = { minCharacters: 3, maxCharacters: 120, debounceMs: 300, maxResults: 20, directoryTtlMs: 30000, perMinute: 20, perHour: 60, globalPerMinute: 600 } as const;
// Count the typed input before normalization, including spaces; never permit blank/control input.
export const studentSearchQuery = z.string().max(STUDENT_SEARCH.maxCharacters).refine(value => Array.from(value).length >= STUDENT_SEARCH.minCharacters && searchName(value).length > 0 && !/[\p{Cc}\p{Cf}]/u.test(value));
