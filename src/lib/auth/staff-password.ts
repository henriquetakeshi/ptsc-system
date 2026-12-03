import 'server-only';
import { DomainError } from '../domain/model';
import * as crypto from './staff-password-crypto.mjs';

export interface StaffPasswords { admin: string; teacher: string }
export const validStaffPasswordHash = crypto.validStaffPasswordHash;
export async function hashStaffPassword(password: string) {
  try { return await crypto.hashStaffPassword(password); }
  catch { throw new DomainError('CONFIGURATION', 503); }
}
export async function verifyStaffPassword(password: string, encoded: string) {
  try { return await crypto.verifyStaffPassword(password, encoded); }
  catch { throw new DomainError('CONFIGURATION', 503); }
}
