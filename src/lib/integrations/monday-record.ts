import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { z } from 'zod';
import { DomainError, type Meeting } from '../domain/model';
import { contactSchema } from '../domain/validation';
const iso = z.iso.datetime({ offset: true });
const deliveryState = z.enum(['pending', 'sent', 'demo', 'failed', 'uncertain', 'superseded']);
// A persisted contact can await its board phone; new booking input remains strictly validated.
const storedContact = contactSchema.extend({ phone: z.union([contactSchema.shape.phone, z.literal('')]) });
const teachingRule = z.object({ key: z.string().min(1), date: z.iso.date(), primaryTeacherId: z.string().min(1), secondaryTeacherId: z.string().min(1), jointOnly: z.boolean().optional() });
const schema = z.object({
  id: z.string().min(1), studentId: z.string().min(1), teacherId: z.string().min(1), slotId: z.string().min(1), ownerEmail: z.string().email(), contact: storedContact,
  campus: z.enum(['Park Way', 'IATE']).optional(),
  venueCampus: z.enum(['Park Way', 'IATE']).optional(),
  start: iso, end: iso, format: z.enum(['in_person', 'online']), status: z.enum(['active', 'cancelled', 'requested', 'rejected']), reason: z.string().max(500).optional(),
  onlineRequest: z.object({ format: z.enum(['in_person', 'online']).optional(), venueCampus: z.enum(['Park Way', 'IATE']).optional(), id: z.string().uuid(), status: z.enum(['pending', 'approved', 'rejected', 'withdrawn']), start: iso, end: iso, reason: z.string().max(500), contact: contactSchema.optional(), requestedBy: z.string().email(), requestedAt: iso, reviewedBy: z.string().email().optional(), reviewedAt: iso.optional(), decisionReason: z.string().max(500).optional(), audit: z.array(z.object({ operationId: z.string().uuid(), fingerprint: z.string(), action: z.enum(['submit', 'approve', 'reject', 'withdraw']), actor: z.string().email(), at: iso, reason: z.string().max(500), start: iso, end: iso })) }).optional(),
  eventId: z.string().optional(), meetUrl: z.string().regex(/^https:\/\/meet\.google\.com\/[a-z-]+$/).optional(),
  meetAccess: z.object({ state: z.enum(['confirmed', 'pending', 'failed']), code: z.string().max(100).optional(), spaceName: z.string().regex(/^spaces\/[A-Za-z0-9_-]{1,128}$/).optional(), checkedAt: iso.optional(), accessType: z.string().max(50).optional(), entryPointAccess: z.string().max(50).optional() }).optional(),
  calendarState: z.enum(['pending', 'sent', 'demo', 'failed', 'uncertain', 'not_needed']), revision: z.number().int().positive(), integrationOperationId: z.string().min(1).max(100).optional(),
  teachingRule: teachingRule.optional(), participantTeacherIds: z.array(z.string().min(1)).min(1).max(2).optional(), calendarParticipantKey: z.string().optional(), participationKey: z.string().optional(),
  deliveries: z.array(z.object({ id: z.string(), channel: z.enum(['email', 'whatsapp']), recipient: z.enum(['guardian', 'teacher', 'admin']), language: z.enum(['pt', 'en']), to: z.string(), text: z.string(), state: deliveryState, providerMessageId: z.string().min(1).max(256).optional(), teacherId: z.string().optional(), subject: z.string().max(250).optional(), templateId: z.string().max(50).optional(), assignmentKey: z.string().optional(), templateVariables: z.record(z.string().regex(/^[a-z_]+$/), z.string().max(2000)).optional(), queueItemId: z.string().min(1).max(100).optional() })),
  history: z.array(z.object({ operationId: z.string(), fingerprint: z.string(), action: z.enum(['book', 'reschedule', 'format', 'cancel']), actor: z.string().email(), actorRole: z.enum(['admin', 'guardian', 'teacher']).optional(), at: iso, previous: z.object({ slotId: z.string(), format: z.enum(['in_person', 'online']), status: z.string(), start: iso.optional(), end: iso.optional(), campus: z.enum(['Park Way', 'IATE']).optional(), venueCampus: z.enum(['Park Way', 'IATE']).optional(), teachingRule: teachingRule.optional() }).optional() }))
});
const digest = (text: string) => createHash('sha256').update(text).digest('hex');
export const RECORD_CHUNK_SIZE = 1800;
const MAX_RECORD_BYTES = 1024 * 1024;
export function encodeRecord(meeting: Meeting, columnIds: string[]) {
  const data = JSON.stringify(meeting);
  if (Buffer.byteLength(data) > MAX_RECORD_BYTES) throw new DomainError('MONDAY_CAPACITY', 503);
  // Long Text trims boundary whitespace. Base64 contains none, preserving chunks exactly
  // while compression avoids duplicating the full notification catalogue in every record.
  const serialized = JSON.stringify({ version: 2, checksum: digest(data), encoding: 'gzip-base64', data: gzipSync(data).toString('base64') });
  // Monday Long Text has a 2,000-character hard limit. Keep a conservative UTF-16 margin.
  const chunks: string[] = [];
  for (let start = 0; start < serialized.length;) {
    let end = Math.min(start + RECORD_CHUNK_SIZE, serialized.length);
    if (end < serialized.length && /[\uD800-\uDBFF]/.test(serialized[end - 1])) end--;
    chunks.push(serialized.slice(start, end)); start = end;
  }
  if (chunks.length > columnIds.length) throw new DomainError('MONDAY_CAPACITY', 503);
  return Object.fromEntries(columnIds.map((id, i) => [id, { text: chunks[i] ?? '' }]));
}
export function decodeRecord(chunks: string[]): Meeting {
  try {
    const envelope = JSON.parse(chunks.join('')) as { version: number; checksum: string; encoding?: string; data: string };
    if (![1, 2].includes(envelope.version) || typeof envelope.data !== 'string') throw new Error('Invalid envelope');
    let data = envelope.data;
    if (envelope.version === 2) {
      if (envelope.encoding !== 'gzip-base64' || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(data)) throw new Error('Invalid encoding');
      data = gunzipSync(Buffer.from(data, 'base64'), { maxOutputLength: MAX_RECORD_BYTES }).toString('utf8');
    }
    if (digest(data) !== envelope.checksum) throw new Error('Corrupt envelope');
    const parsed = schema.parse(JSON.parse(data));
    if (+new Date(parsed.end) <= +new Date(parsed.start)) throw new Error('Invalid interval');
    if (parsed.onlineRequest && +new Date(parsed.onlineRequest.end) - +new Date(parsed.onlineRequest.start) !== 15 * 60000) throw new Error('Invalid request interval');
    return parsed;
  } catch { throw new DomainError('MONDAY_SCHEMA', 503); }
}
