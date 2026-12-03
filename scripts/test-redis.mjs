import { randomUUID, createHash } from 'node:crypto';
import { fork } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import nextEnv from '@next/env';
import ts from 'typescript';
import { infrastructureStatus } from './lib/infrastructure.mjs';

const args = process.argv.slice(2);
if (args.includes('--help') || args.some(arg => !['--run', '--prepare'].includes(arg)) || args.length > 1) {
  console.log('Usage: npm.cmd run redis:check [-- --prepare|--run]');
  console.log('Default: configuration-only, no requests. --prepare compiles the actual adapters and starts two isolated workers without network calls. --run verifies Redis with unique synthetic keys. Neither mode calls business integrations or enables production gates.');
  process.exit(args.length === 1 && args[0] === '--help' ? 0 : 1);
}
nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
const status = infrastructureStatus(process.env), credentialsPresent = !['missing', 'invalid'].includes(status.checks.REDIS_REST_URL) && !['missing', 'invalid'].includes(status.checks.REDIS_REST_TOKEN);
const prepareOnly = args.includes('--prepare');
if (!prepareOnly && (!args.includes('--run') || !credentialsPresent)) {
  console.log(JSON.stringify({ mode: 'configuration_only', credentialsPresent, requests: 0, liveVerified: false, productionControlsChanged: false, next: credentialsPresent ? 'Use --run for isolated synthetic-key verification.' : 'Configure REDIS_REST_URL and REDIS_REST_TOKEN privately first.' }));
  process.exit(credentialsPresent ? 0 : 1);
}

const runId = randomUUID(), runRoot = new URL(`../.tmp/redis-homologation/${runId}/`, import.meta.url), moduleRoot = new URL('runtime/', runRoot);
const lockPrefix = `ptsc:lock:infra-probe:${runId}:`, ordinaryPrefix = `ptsc:infra-probe:${runId}:`;
const lockKeys = new Set(), ordinaryKeys = new Set(), peers = [], steps = [], hashes = {};
let store, stage = 'compile_actual_adapters', passed = false, cleanupVerified = true;
function assert(value) { if (!value) throw new Error('PROBE_ASSERTION'); }
function waitMessage(peer, predicate, timeout = 25000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { cleanup(); reject(new Error('PROBE_TIMEOUT')); }, timeout);
    function cleanup() { clearTimeout(timer); peer.off('message', message); peer.off('exit', exit); peer.off('error', exit); }
    function message(value) { if (predicate(value)) { cleanup(); resolve(value); } }
    function exit() { cleanup(); reject(new Error('PROBE_PROCESS_EXITED')); }
    peer.on('message', message); peer.once('exit', exit); peer.once('error', exit);
  });
}
function run(peer, resources, mode) {
  const id = randomUUID(), outcome = waitMessage(peer, m => m.event === 'result' && m.id === id);
  outcome.catch(() => {}); // Still reject when awaited; avoid an unhandled rejection during a delayed peer operation.
  for (const resource of resources) {
    assert(resource.startsWith(`infra-probe:${runId}:`)); lockKeys.add(`ptsc:lock:${resource}`);
  }
  const entered = mode === 'hold' ? waitMessage(peer, m => m.event === 'entered' && m.id === id) : null;
  entered?.catch(() => {});
  peer.send({ type: 'run', id, resources, mode });
  return { id, outcome, entered };
}
async function stop(peer) {
  if (peer.exitCode !== null || peer.signalCode !== null) return;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('PROBE_PROCESS_EXIT_TIMEOUT')), 8000);
    peer.once('exit', () => { clearTimeout(timer); resolve(); });
    peer.kill();
  });
}
async function releaseProbeLocks(keys) {
  for (const key of keys) {
    assert(key.startsWith(lockPrefix));
    const token = await store.eval("return redis.call('GET',KEYS[1])", [key], []);
    if (typeof token === 'string') await store.eval("if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0", [key], [token]);
    assert(await store.eval("return redis.call('EXISTS',KEYS[1])", [key], []) === 0);
  }
}
async function compileActualAdapters() {
  // Mirror only these four source modules; business runtime and integrations are never loaded.
  for (const name of ['src/lib/domain/model.ts', 'src/lib/auth/policy.ts', 'src/lib/auth/store.ts', 'src/lib/integrations/locks.ts']) {
    const source = await readFile(new URL(`../${name}`, import.meta.url), 'utf8');
    hashes[name] = createHash('sha256').update(source).digest('hex');
    const result = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 }, reportDiagnostics: true });
    assert(!result.diagnostics?.some(d => d.category === ts.DiagnosticCategory.Error));
    const code = result.outputText.replace(/(from\s+['"])(\.\.?\/[^'"]+)(['"])/g, (_whole, start, path, end) => `${start}${path}.mjs${end}`);
    const output = new URL(name.replace(/\.ts$/, '.mjs'), moduleRoot);
    await mkdir(new URL('.', output), { recursive: true }); await writeFile(output, code, 'utf8');
  }
}
async function peer() {
  const system = Object.fromEntries(Object.entries(process.env).filter(([key]) => /^(path|systemroot|windir|temp|tmp|userprofile|home|lang|tz)$/i.test(key)));
  const env = { ...system, PTSC_REDIS_PROBE_ROOT: moduleRoot.href, REDIS_REST_URL: prepareOnly ? 'https://redis-probe.invalid' : process.env.REDIS_REST_URL, REDIS_REST_TOKEN: prepareOnly ? 'synthetic-only' : process.env.REDIS_REST_TOKEN };
  const child = fork(fileURLToPath(new URL('redis-probe-worker.mjs', import.meta.url)), [], { env, stdio: ['ignore', 'ignore', 'ignore', 'ipc'], windowsHide: true });
  peers.push(child);
  const ready = await waitMessage(child, m => ['ready', 'startup_failed'].includes(m.event)); assert(ready.event === 'ready');
  return child;
}

try {
  await mkdir(runRoot, { recursive: true }); await compileActualAdapters();
  if (prepareOnly) {
    stage = 'two_process_startup_without_network';
    const a = await peer(), b = await peer(); assert(a.pid !== b.pid);
    steps.push('compiled_actual_adapters', stage); passed = true;
  } else {
  const { RedisRestStore } = await import(new URL('src/lib/auth/store.mjs', moduleRoot).href);
  store = new RedisRestStore(process.env.REDIS_REST_URL, process.env.REDIS_REST_TOKEN);
  const second = new RedisRestStore(process.env.REDIS_REST_URL, process.env.REDIS_REST_TOKEN);
  const key = suffix => { const value = ordinaryPrefix + suffix; ordinaryKeys.add(value); return value; };
  stage = 'read_write_ttl_and_nx';
  const transient = key('transient');
  assert(await store.set(transient, { synthetic: true }, 120, true));
  assert((await second.get(transient))?.synthetic === true);
  assert(await second.set(transient, { overwritten: true }, 120, true) === false);
  const ttl = await store.eval("return redis.call('TTL',KEYS[1])", [transient], []); assert(ttl > 0 && ttl <= 120);
  steps.push(stage);
  stage = 'atomic_counter_and_otp';
  const counter = key('counter'); assert((await Promise.all([store.increment(counter, 120), second.increment(counter, 120)])).sort().join() === '1,2');
  const otp = key('otp'), now = Date.now();
  await store.set(otp, { digest: 'synthetic-probe-digest', email: 'synthetic@example.test', attempts: 0, expires: now + 120000 }, 120);
  const consumed = await Promise.all([store.claimOtp(otp, 'synthetic-probe-digest', now), second.claimOtp(otp, 'synthetic-probe-digest', now)]);
  assert(consumed.filter(Boolean).length === 1);
  const send = key('send-rate'); assert((await store.reserveOtpSend(send, now)).allowed); assert(!(await second.reserveOtpSend(send, now)).allowed);
  assert((await second.reserveOtpSend(send, now + 300000)).allowed); assert((await store.reserveOtpSend(send, now + 600000)).allowed); assert(!(await second.reserveOtpSend(send, now + 900000)).allowed);
  steps.push(stage);
  const a = await peer(), b = await peer(); assert(a.pid !== b.pid);
  const resources = [`infra-probe:${runId}:teacher:one`, `infra-probe:${runId}:student:one`], competing = [resources[0], `infra-probe:${runId}:student:two`];
  stage = 'two_process_exclusion';
  const first = run(a, resources, 'hold'); await first.entered;
  assert((await run(b, competing, 'complete').outcome).code === 'BUSY');
  assert(await store.eval("return redis.call('EXISTS',KEYS[1])", [`ptsc:lock:${competing[1]}`], []) === 0);
  a.send({ type: 'release', id: first.id }); assert((await first.outcome).ok); assert((await run(b, competing, 'complete').outcome).ok);
  steps.push(stage);
  stage = 'uncertain_write_quarantine';
  assert((await run(a, resources, 'uncertain').outcome).code === 'WRITE_UNCERTAIN');
  for (const resource of resources) assert(await store.eval("return redis.call('TTL',KEYS[1])", [`ptsc:lock:${resource}`], []) === -1);
  assert((await run(b, resources, 'complete').outcome).code === 'BUSY');
  await releaseProbeLocks(resources.map(r => `ptsc:lock:${r}`));
  assert((await run(b, resources, 'complete').outcome).ok); steps.push(stage);
  stage = 'writer_crash_and_audited_synthetic_recovery';
  const crash = run(a, resources, 'hold');
  // The expected rejection is observed before terminating the holder process.
  const crashed = crash.outcome.catch(() => null);
  await crash.entered; await stop(a); await crashed;
  assert((await run(b, resources, 'complete').outcome).code === 'BUSY');
  await releaseProbeLocks(resources.map(r => `ptsc:lock:${r}`));
  assert((await run(b, resources, 'complete').outcome).ok); steps.push(stage);
  passed = true;
  }
} catch {
  // External errors may contain endpoints/tokens. Only a fixed stage name is recorded.
  passed = false;
} finally {
  for (const child of peers) try { await stop(child); } catch { cleanupVerified = false; }
  if (store && cleanupVerified) {
    try {
      await releaseProbeLocks([...lockKeys]);
      for (const key of ordinaryKeys) { assert(key.startsWith(ordinaryPrefix)); await store.delete(key); }
    } catch { cleanupVerified = false; }
  }
  const report = { at: new Date().toISOString(), runId, mode: prepareOnly ? 'prepare_only' : 'live_synthetic_keys', passed: passed && cleanupVerified, liveRedisVerified: !prepareOnly && passed && cleanupVerified, failedStage: passed ? null : stage, stepsPassed: steps, workerProcesses: peers.map(p => p.pid), cleanupVerified, sourceHashes: hashes, syntheticKeysOnly: true, providerFailoverOrEvictionApproved: false, productionControlsChanged: false, businessWritesOrMessages: false };
  await mkdir(runRoot, { recursive: true });
  await writeFile(new URL('report.json', runRoot), JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report, null, 2));
  if (!report.passed) process.exitCode = 1;
}
