import { createHmac, randomBytes } from 'node:crypto';
import type { TransientStore } from '../auth/store';
import { DomainError, type Actor, type Clock, type Slot } from '../domain/model';
import { conflictsWithBreak, systemClock } from '../domain/time';
import { adjacentIntervals } from '../domain/consecutive-family';

export const SLOT_HOLD_SECONDS = 5 * 60;
export interface SlotHold { token: string; acquiredAt: string; expiresAt: string; serverNow: string }
interface HoldRecord { token: string; owner: string; student: string; slot: string; start: string; end: string; acquired: number; expires: number; family?: string; consecutiveFamilyKey?: string }

/** Short-lived coordination only. Mutations run inside the same teacher/student mutex as commit. */
export class SlotHolds {
  constructor(private store: TransientStore, private secret: string, private clock: Clock = systemClock) {}
  private hash(value: string) { return createHmac('sha256', this.secret).update(value).digest('hex'); }
  private key(teacherId: string) { return `ptsc:holds:${this.hash(teacherId)}`; }
  private conflicts(actor: Actor, hold: HoldRecord, slot: Slot) {
    const consecutive = !!slot.consecutiveFamilyKey && slot.formats.length === 1 && slot.formats[0] === 'in_person' && hold.consecutiveFamilyKey === slot.consecutiveFamilyKey && hold.family === this.hash(actor.email) && adjacentIntervals(hold, slot);
    return conflictsWithBreak(hold, slot) && !consecutive;
  }
  private async current(teacherId: string) {
    return (await this.store.get<HoldRecord[]>(this.key(teacherId)) ?? []).filter(h => h.expires > +this.clock.now());
  }
  private async save(teacherId: string, rows: HoldRecord[]) {
    if (!rows.length) return this.store.delete(this.key(teacherId));
    await this.store.set(this.key(teacherId), rows, Math.max(1, Math.ceil((Math.max(...rows.map(h => h.expires)) - +this.clock.now()) / 1000)));
  }
  async blockedSlots(actor: Actor, studentId: string, teacherId: string, slots: Slot[]) {
    const rows = await this.current(teacherId), owner = this.hash(actor.sessionId), student = this.hash(studentId);
    return new Set(slots.filter(slot => rows.some(h => !(h.owner === owner && h.student === student) && this.conflicts(actor, h, slot))).map(slot => slot.id));
  }
  async reserve(actor: Actor, studentId: string, slot: Slot, resources = [slot.teacherId], scope = resources): Promise<SlotHold> {
    const ids = [...new Set([...scope, ...resources])], lists = await Promise.all(ids.map(id => this.current(id)));
    const owner = this.hash(actor.sessionId), student = this.hash(studentId), slotKey = this.hash(slot.id);
    if (lists.some((rows, i) => resources.includes(ids[i]) && rows.some(h => !(h.owner === owner && h.student === student) && this.conflicts(actor, h, slot)))) throw new DomainError('HOLD_CONFLICT', 409);
    const existing = lists.flat().find(h => h.owner === owner && h.student === student && h.slot === slotKey && h.start === slot.start && h.end === slot.end);
    const now = +this.clock.now();
    const hold: HoldRecord = existing ?? { token: randomBytes(32).toString('hex'), owner, student, slot: slotKey, start: slot.start, end: slot.end, acquired: now, expires: now + SLOT_HOLD_SECONDS * 1000, ...(slot.consecutiveFamilyKey ? { family: this.hash(actor.email), consecutiveFamilyKey: slot.consecutiveFamilyKey } : {}) };
    // Repeated clicks reuse the original expiry. Switching replaces only this user's hold for this student.
    // The caller owns every teacher mutex. Partial store failures keep capacity closed until TTL.
    for (let i = 0; i < ids.length; i++) await this.save(ids[i], [...lists[i].filter(h => !(h.owner === owner && h.student === student)), ...resources.includes(ids[i]) ? [hold] : []]);
    return { token: hold.token, acquiredAt: new Date(hold.acquired).toISOString(), expiresAt: new Date(hold.expires).toISOString(), serverNow: new Date(now).toISOString() };
  }
  async assertOwned(actor: Actor, studentId: string, slot: Slot, token?: string, resources = [slot.teacherId]) {
    const lists = await Promise.all(resources.map(id => this.current(id)));
    if (!token || lists.some(rows => !rows.some(h => h.token === token && h.owner === this.hash(actor.sessionId) && h.student === this.hash(studentId) && h.slot === this.hash(slot.id) && h.start === slot.start && h.end === slot.end))) throw new DomainError('HOLD_EXPIRED', 409);
  }
  async release(actor: Actor, studentId: string, teacherId: string, token: string) {
    const rows = await this.current(teacherId);
    await this.save(teacherId, rows.filter(h => !(h.token === token && h.owner === this.hash(actor.sessionId) && h.student === this.hash(studentId))));
  }
  async clearStudent(studentId: string, teacherId: string) {
    await this.save(teacherId, (await this.current(teacherId)).filter(h => h.student !== this.hash(studentId)));
  }
}
