import { z } from 'zod';
export const normalizeEmail = (value: string) => value.trim().toLowerCase();
export const searchName = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').trim().replace(/\s+/g, ' ').toLowerCase();
export function normalizeName(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR').split(' ').map((part, i) => i && ['da', 'de', 'do', 'dos', 'das', 'e'].includes(part) ? part : part.replace(/(^|[-'])\p{L}/gu, x => x.toLocaleUpperCase('pt-BR'))).join(' ');
}
export const fullName = z.string().trim().min(5).max(120).regex(/^[\p{L}\p{M}]+(?:[-' ][\p{L}\p{M}]+)+$/u).transform(normalizeName);
export const emailSchema = z.string().trim().email().max(254).transform(normalizeEmail);
const ddds = new Set('11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' '));
export function phoneDigits(value: string) { const n = value.replace(/\D/g, ''); return n.length === 13 && n.startsWith('55') ? n.slice(2) : n; }
export const phoneSchema = z.string().max(30).regex(/^[+\d\s().-]+$/).transform(phoneDigits).refine(n => /^\d{2}9\d{8}$/.test(n) && ddds.has(n.slice(0, 2)) && !/^(\d)\1{7}$/.test(n.slice(3))).transform(n => `+55${n}`);
export function maskPhone(value: string) { const n = phoneDigits(value).slice(0, 11); return n.length > 7 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n.length > 2 ? `(${n.slice(0, 2)}) ${n.slice(2)}` : n; }
export const contactSchema = z.object({ name: fullName, email: emailSchema, phone: phoneSchema, whatsappConsent: z.boolean() });
export const operationSchema = z.object({
  operationId: z.string().uuid(), action: z.enum(['book', 'reschedule', 'format', 'cancel']),
  studentId: z.string().min(1).max(100), meetingId: z.string().max(100).optional(),
  slotId: z.string().max(100).optional(), format: z.enum(['in_person', 'online']),
  contact: contactSchema, reason: z.string().trim().max(500).optional(),
  contactProof: z.string().max(2048).optional(), expectedRevision: z.number().int().nonnegative().optional(),
  holdToken: z.string().regex(/^[a-f0-9]{64}$/).optional()
}).strict();
export const holdRequestSchema = z.object({ studentId: z.string().min(1).max(100), slotId: z.string().min(1).max(100), format: z.enum(['in_person', 'online']), meetingId: z.string().min(1).max(100).optional() }).strict();
export const releaseHoldSchema = z.object({ studentId: z.string().min(1).max(100), holdToken: z.string().regex(/^[a-f0-9]{64}$/) }).strict();
export type Operation = z.infer<typeof operationSchema>;
