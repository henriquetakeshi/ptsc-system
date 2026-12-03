import { randomBytes, randomUUID } from 'node:crypto';
import { open, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { initialSessionSecretEnvironment } from './lib/infrastructure.mjs';

const args = process.argv.slice(2);
if (args.length) {
  console.log('Usage: npm.cmd run infra:init');
  console.log('Initializes only a blank SESSION_SECRET in .env.local. Existing values and production controls are preserved; no secret is printed.');
  process.exit(args.length === 1 && args[0] === '--help' ? 0 : 1);
}
const target = new URL('../.env.local', import.meta.url), lockPath = new URL('../.env.local.infra-init.lock', import.meta.url);
const temporary = new URL(`../.env.local.infra-init-${randomUUID()}.tmp`, import.meta.url);
let lock, temporaryCreated = false;
async function readEnvironment() { try { return await readFile(target, 'utf8'); } catch (error) { if (error.code === 'ENOENT') return ''; throw error; } }
try {
  lock = await open(lockPath, 'wx', 0o600);
  const before = await readEnvironment(), result = initialSessionSecretEnvironment(before, randomBytes(48).toString('base64url'));
  if (result.created) {
    await writeFile(temporary, result.content, { encoding: 'utf8', flag: 'wx', mode: 0o600 }); temporaryCreated = true;
    if (await readEnvironment() !== before) throw new Error('CONCURRENT_CHANGE');
    await rename(temporary, target); temporaryCreated = false;
  }
  console.log(JSON.stringify({ sessionSecret: result.created ? 'initialized_privately' : 'already_configured_preserved', otherEnvironmentValuesPreserved: true, productionControlsChanged: false, externalCalls: 0 }));
} catch {
  console.error('Initialization not completed. Check duplicate/weak existing SESSION_SECRET or concurrent setup. No credential or secret was printed; existing values are not rotated.');
  process.exitCode = 1;
} finally {
  if (temporaryCreated) await unlink(temporary).catch(() => {});
  if (lock) { await lock.close(); await unlink(lockPath); }
}
