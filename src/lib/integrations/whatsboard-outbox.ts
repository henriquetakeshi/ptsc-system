import 'server-only';
import { createHash } from 'node:crypto';
import { DomainError, UncertainWriteError, type Delivery, type MessageService, type ReservationLockProvider } from '../domain/model';
import { whatsBoardPayload } from '../domain/whatsboard';
import catalog from '../domain/whatsboard-catalog.json';
import { cell, MondayClient, canonicalTeacherPhone } from './monday';

type QueueRow = { id: string; name: string; column_values: { id: string; text: string | null; value: string | null }[] };
export class WhatsBoardDraftOutbox implements MessageService {
  constructor(private client: MondayClient, private locks: ReservationLockProvider, private boardId = catalog.boardId) {}
  private async row(message: Delivery) {
    const columns = catalog.columns;
    const data = await this.client.query<{ boards: { items_page: { cursor: string | null; items: QueueRow[] } }[] }>('query($boards:[ID!]!,$params:ItemsQuery,$columns:[String!]){boards(ids:$boards){items_page(limit:2,query_params:$params){cursor items{id name column_values(ids:$columns){id text value}}}}}', { boards: [this.boardId], params: { rules: [{ column_id: columns.deliveryId, compare_value: [message.id], operator: 'any_of' }] }, columns: Object.values(columns) });
    const page = data.boards[0]?.items_page;
    if (!page || page.cursor || page.items.length > 1) throw new DomainError('WHATSBOARD_QUEUE_AMBIGUOUS', 503);
    return page.items[0];
  }
  async supersede(message: Delivery) {
    const columns = catalog.columns, identity = createHash('sha256').update(message.id).digest('hex');
    return this.locks.run([`notification:${identity}`], async () => {
      const existing = await this.row(message);
      if (!existing || existing.id !== message.queueItemId || cell(existing, columns.payloadHash) !== whatsBoardPayload(message).hash || cell(existing, columns.providerMessageId)) throw new DomainError('WHATSBOARD_DRAFT_UNCERTAIN', 409);
      const state = cell(existing, columns.dispatch);
      if (state === 'SUPERSEDED') return true;
      if (state !== 'DRAFT') throw new DomainError('WHATSBOARD_DRAFT_UNCERTAIN', 409);
      await this.client.query('mutation($board:ID!,$item:ID!,$values:JSON!){change_multiple_column_values(board_id:$board,item_id:$item,column_values:$values){id}}', { board: this.boardId, item: existing.id, values: JSON.stringify({ [columns.dispatch]: 'SUPERSEDED' }) }, true);
      return true;
    });
  }
  async send(message: Delivery) {
    const payload = whatsBoardPayload(message), columns = catalog.columns;
    const identity = createHash('sha256').update(message.id).digest('hex');
    return this.locks.run([`notification:${identity}`], async () => {
      const values = { ...payload.values, [columns.phone]: { phone: payload.phone, countryShortName: 'BR' }, [columns.deliveryId]: message.id, [columns.templateId]: message.templateId!, [columns.templateName]: payload.templateName, [columns.recipient]: message.recipient, [columns.teacherId]: message.teacherId ?? '', [columns.payloadHash]: payload.hash, [columns.text]: { text: message.text }, [columns.providerMessageId]: '', [columns.dispatch]: 'DRAFT' };
      const existing = await this.row(message);
      let id = existing?.id;
      if (id) {
        for (const [key, expected] of Object.entries(values)) {
          if ([columns.dispatch, columns.providerMessageId].includes(key)) continue;
          const actual = cell(existing!, key), wanted = typeof expected === 'string' ? expected : 'text' in expected ? expected.text : expected.phone;
          if ((key === columns.phone ? canonicalTeacherPhone(actual) : actual) !== wanted) throw new DomainError('WHATSBOARD_PAYLOAD_CHANGED', 409);
        }
      } else {
        const saved = await this.client.query<{ create_item: { id: string } }>('mutation($board:ID!,$group:String!,$name:String!,$values:JSON!){create_item(board_id:$board,group_id:$group,item_name:$name,column_values:$values){id}}', { board: this.boardId, group: catalog.groupId, name: `${message.templateId} · ${identity.slice(0, 16)}`, values: JSON.stringify(values) }, true);
        id = saved.create_item?.id;
        if (!id) throw new UncertainWriteError();
      }
      // A queue item and a manually edited status are never a WhatsBoard message receipt.
      // This adapter only stages immutable drafts; activation awaits a verified provider contract.
      return { state: 'pending' as const, queueItemId: id };
    });
  }
  async otp(): Promise<void> { throw new DomainError('FORBIDDEN', 403); }
}
