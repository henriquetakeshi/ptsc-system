import { describe, expect, it, vi } from 'vitest';
import catalog from '@/lib/domain/whatsboard-catalog.json';
import templates from '@/lib/domain/message-templates.json';
import { renderTemplate, type TemplateId } from '@/lib/domain/message-catalog';
import { whatsBoardPayload } from '@/lib/domain/whatsboard';
import { WhatsBoardDraftOutbox } from '@/lib/integrations/whatsboard-outbox';
import { MondayClient } from '@/lib/integrations/monday';
import { MemoryLockProvider } from '@/lib/integrations/locks';
import { decodeRecord, encodeRecord } from '@/lib/integrations/monday-record';
import { demoFixture } from '@/lib/demo/repository';
import { UncertainWriteError, type Delivery } from '@/lib/domain/model';

function sample(id: TemplateId = 'T02', online = false): Delivery {
  const values = Object.fromEntries(Object.keys(catalog.variables).map(key => [key, `Fixture ${key}`]));
  Object.assign(values, { parent_name: 'Parent', parent_full_name: 'Parent Example', student_name: 'Student Example', teacher_name: 'Teacher Example', teacher_first_name: 'Teacher', format_pt: online ? 'Online' : 'Presencial', format_en: online ? 'Online' : 'In person', access_details_pt: online ? 'Link da reunião: https://meet.google.com/abc-defg-hij' : 'Local: Espaço físico da Joyful Village', access_details_en: online ? 'Meeting link: https://meet.google.com/abc-defg-hij' : 'Location: Joyful Village premises', meet_link: 'https://meet.google.com/abc-defg-hij' });
  const recipient = catalog.templates.find(t => t.id === id)!.recipient as Delivery['recipient'];
  return { id: 'operation:recipient:whatsapp', channel: 'whatsapp', recipient, language: recipient === 'teacher' ? 'en' : 'pt', to: '+5561991234567', state: 'pending', ...renderTemplate(id, values) };
}
function queue() {
  const client = new MondayClient('synthetic-token', 'TEST'), rows: { id: string; name: string; column_values: { id: string; value: string; text: string }[] }[] = [];
  const query = vi.spyOn(client, 'query').mockImplementation(async (statement, variables) => {
    if (statement.startsWith('query')) return { boards: [{ items_page: { cursor: null, items: rows } }] };
    const values = JSON.parse(variables.values as string);
    if (statement.includes('change_multiple_column_values')) {
      const row = rows.find(r => r.id === variables.item)!;
      for (const [id, value] of Object.entries(values)) Object.assign(row.column_values.find(c => c.id === id)!, { value: JSON.stringify(value), text: value });
      return { change_multiple_column_values: { id: row.id } };
    }
    rows.push({ id: 'queue-item-1', name: 'Queue', column_values: Object.entries(values).map(([id, value]) => ({ id, value: JSON.stringify(value), text: typeof value === 'string' ? value : '' })) });
    return { create_item: { id: 'queue-item-1' } };
  });
  return { client, rows, query, gateway: new WhatsBoardDraftOutbox(client, new MemoryLockProvider()) };
}
describe('WhatsBoard catalog and immutable draft queue', () => {
  it('covers every notification template with nineteen unique board-scoped names', () => {
    expect(catalog.templates).toHaveLength(19);
    expect(new Set(catalog.templates.map(t => t.name)).size).toBe(19);
    expect(new Set(catalog.templates.map(t => t.id))).toEqual(new Set(Object.keys(templates).filter(id => id !== 'T01')));
    for (const entry of catalog.templates) {
      const message = sample(entry.id as TemplateId, 'variant' in entry ? entry.variant === 'online' : ['T06', 'T07', 'T15', 'T16'].includes(entry.id));
      expect(whatsBoardPayload(message).templateName).toBe(entry.name);
    }
  });
  it('stages one draft under concurrent retries without treating its id as a message receipt', async () => {
    const q = queue(), message = sample();
    const results = await Promise.all([q.gateway.send(message), q.gateway.send(message)]);
    expect(results).toEqual([{ state: 'pending', queueItemId: 'queue-item-1' }, { state: 'pending', queueItemId: 'queue-item-1' }]);
    expect(q.query.mock.calls.filter(([statement]) => statement.startsWith('mutation'))).toHaveLength(1);
    const values = JSON.parse(q.query.mock.calls.find(([statement]) => statement.startsWith('mutation'))![1].values as string);
    expect(values[catalog.columns.dispatch]).toBe('DRAFT'); expect(values[catalog.columns.providerMessageId]).toBe('');
    expect(values[catalog.columns.phone]).toEqual({ phone: message.to, countryShortName: 'BR' });
  });
  it('refuses to retarget an existing delivery when its destination changes', async () => {
    const q = queue(), message = sample(); await q.gateway.send(message);
    await expect(q.gateway.send({ ...message, to: '+5561997654321' })).rejects.toMatchObject({ code: 'WHATSBOARD_PAYLOAD_CHANGED' });
    expect(q.query.mock.calls.filter(([statement]) => statement.startsWith('mutation'))).toHaveLength(1);
  });
  it('withdraws only a matching unsent draft, preserving its body and making repeated withdrawal safe', async () => {
    const q = queue(), message = sample(); const result = await q.gateway.send(message);
    const staged = { ...message, queueItemId: result.queueItemId };
    expect(await q.gateway.supersede(staged)).toBe(true); expect(await q.gateway.supersede(staged)).toBe(true);
    expect(q.rows[0].column_values.find(c => c.id === catalog.columns.dispatch)?.text).toBe('SUPERSEDED');
    expect(JSON.parse(q.rows[0].column_values.find(c => c.id === catalog.columns.text)!.value).text).toBe(message.text);
    expect(q.query.mock.calls.filter(([statement]) => statement.includes('change_multiple_column_values'))).toHaveLength(1);
  });
  it('does not withdraw a draft that an external actor armed or assigned an unverified receipt', async () => {
    const q = queue(), message = sample(), result = await q.gateway.send(message);
    Object.assign(q.rows[0].column_values.find(c => c.id === catalog.columns.dispatch)!, { value: JSON.stringify('READY'), text: 'READY' });
    await expect(q.gateway.supersede({ ...message, queueItemId: result.queueItemId })).rejects.toMatchObject({ code: 'WHATSBOARD_DRAFT_UNCERTAIN' });
    expect(q.query.mock.calls.filter(([statement]) => statement.startsWith('mutation'))).toHaveLength(1);
  });
  it('does not accept manually edited status or a typed receipt as proof of sending', async () => {
    const q = queue(), message = sample(); await q.gateway.send(message);
    for (const [id, value] of [[catalog.columns.dispatch, 'SENT'], [catalog.columns.providerMessageId, 'unverified-typed-id']]) Object.assign(q.rows[0].column_values.find(c => c.id === id)!, { value: JSON.stringify(value), text: value });
    expect(await q.gateway.send(message)).toEqual({ state: 'pending', queueItemId: 'queue-item-1' });
  });
  it('rejects OTP, missing snapshots and modified text before any Monday request', async () => {
    const q = queue(), message = sample();
    for (const input of [{ ...message, templateId: 'T01' }, { ...message, templateVariables: undefined }, { ...message, text: 'modified' }]) await expect(q.gateway.send(input)).rejects.toBeDefined();
    expect(q.query).not.toHaveBeenCalled();
  });
  it('blocks an online draft whose canonical body still waits for Meet', () => {
    const message = sample('T02', true), variables = { ...message.templateVariables!, meet_link: 'pending', access_details_pt: 'Link da reunião: pending' };
    expect(() => whatsBoardPayload({ ...message, ...renderTemplate('T02', variables) })).toThrow('WHATSBOARD_WAIT_MEET');
  });
  it('does not expose the meeting link to a teacher removed from the appointment', () => {
    const message = sample('T19', true), variables = { ...message.templateVariables!, access_details_en: 'You are no longer assigned to attend this meeting. Please follow your updated teaching schedule.' };
    const payload = whatsBoardPayload({ ...message, ...renderTemplate('T19', variables) });
    expect(payload.values[catalog.columns.meet_link]).toBe('');
    expect(payload.values[catalog.columns.access_details_en]).not.toContain('https://');
  });
  it('preserves uncertain queue creation rather than returning a synthetic success', async () => {
    const q = queue(); q.query.mockResolvedValueOnce({ boards: [{ items_page: { cursor: null, items: [] } }] }).mockRejectedValueOnce(new UncertainWriteError());
    await expect(q.gateway.send(sample())).rejects.toBeInstanceOf(UncertainWriteError);
  });
  it('retains template snapshots and queue references through the Monday record codec', () => {
    const meeting = demoFixture().meetings[0], message = { ...sample(), queueItemId: 'queue-item-1' }, columns = Array.from({ length: 16 }, (_, i) => `part-${i}`), record = { ...meeting, deliveries: [message] };
    const encoded = encodeRecord(record, columns);
    expect(decodeRecord(columns.map(key => encoded[key].text)).deliveries).toEqual([message]);
  });
});
