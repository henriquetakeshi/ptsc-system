import { mkdir, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import { infrastructureStatus } from './lib/infrastructure.mjs';

const args = process.argv.slice(2);
if (args.length) {
  console.log('Usage: npm.cmd run infra:check');
  console.log('Offline sanitized preflight; makes no network calls and changes no configuration. Missing/invalid required values return exit code 1.');
  process.exit(args.length === 1 && args[0] === '--help' ? 0 : 1);
}
try {
  nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
  const report = { at: new Date().toISOString(), ...infrastructureStatus(process.env) };
  const directory = new URL('../.tmp/infrastructure/', import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('preflight.json', directory), JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report, null, 2));
  if (!report.configurationReady) process.exitCode = 1;
} catch {
  console.error('Preflight could not complete. No environment values or credentials were printed.');
  process.exitCode = 1;
}
