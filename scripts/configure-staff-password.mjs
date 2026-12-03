import { open, readFile, unlink, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { hashStaffPassword } from '../src/lib/auth/staff-password-crypto.mjs';
import { initialStaffPasswordEnvironment } from './lib/initial-staff-password.mjs';

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--help') {
  console.log('Usage: npm.cmd run staff:password -- --role admin|teacher');
  console.log('Initial setup only: prompts privately and fills a blank role hash in .env.local. Existing passwords are fixed and cannot be replaced.');
  process.exit(0);
}
const role = args[1];
if (args.length !== 2 || args[0] !== '--role' || !['admin', 'teacher'].includes(role)) {
  console.error('Use --role admin|teacher in an interactive terminal. Passwords are never accepted as command arguments.');
  process.exit(1);
}
const target = new URL('../.env.local', import.meta.url), lockPath = new URL('../.env.local.staff-init.lock', import.meta.url);
const key = role === 'admin' ? 'STAFF_ADMIN_PASSWORD_HASH' : 'STAFF_TEACHER_PASSWORD_HASH';
async function environment() {
  try { return await readFile(target, 'utf8'); } catch (error) { if (error.code === 'ENOENT') return ''; throw error; }
}
try { initialStaffPasswordEnvironment(await environment(), key, ''); }
catch { console.error('This role password is already configured or has an invalid duplicate entry. Password replacement is not supported.'); process.exit(1); }
if (!process.stdin.isTTY || !process.stdout.isTTY) { console.error('Initial setup requires a private interactive terminal.'); process.exit(1); }
const controller = new AbortController();
const output = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
const terminal = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
let lock;
terminal.on('SIGINT', () => controller.abort());
async function prompt(label) {
  process.stdout.write(label);
  const value = await terminal.question('', { signal: controller.signal });
  process.stdout.write('\n');
  return value;
}
try {
  const password = await prompt('Password (hidden): '), confirmation = await prompt('Confirm password (hidden): ');
  if (!password.length || password.length > 256 || password !== confirmation) throw new Error('INVALID_PASSWORD');
  terminal.close();
  const hash = await hashStaffPassword(password);
  lock = await open(lockPath, 'wx', 0o600);
  // Re-read while exclusively provisioning so a concurrent run cannot replace a credential.
  const updated = initialStaffPasswordEnvironment(await environment(), key, hash);
  await writeFile(target, updated, { encoding: 'utf8', mode: 0o600 });
  console.log(`${key} initially configured privately. The password is fixed. No password or hash printed.`);
} catch {
  console.error('Initial setup not completed. The role must have no configured password, matching inputs and no concurrent setup. Existing credentials are preserved.');
  process.exitCode = 1;
} finally { terminal.close(); if (lock) { await lock.close(); await unlink(lockPath); } }
