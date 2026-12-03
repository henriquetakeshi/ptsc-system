import { existsSync, mkdirSync, createWriteStream } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localEnvironment } from './lib/local-environment.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// The borrowed computer also has Node 26 installed. Reuse its restored Node 22 if needed.
// Other machines select Node 22 using .nvmrc/.node-version or a normal Node 22 installation.
if (Number(process.versions.node.split('.')[0]) !== 22) {
  const restored = resolve(root, '../.tools/node-v22.23.5-win-x64/node.exe');
  if (process.platform !== 'win32' || !existsSync(restored)) {
    console.error('PTSC requer Node.js 22.x. Ative a versão de .nvmrc antes de executar este comando.');
    process.exit(1);
  }
  const child = spawn(restored, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], { cwd: root, windowsHide: true, stdio: 'inherit' });
  child.on('error', error => { console.error(error.message); process.exitCode = 1; });
  child.on('close', code => { process.exitCode = code ?? 1; });
} else {
  const commands = {
    typegen: ['node_modules/next/dist/bin/next', 'typegen'],
    dev: ['node_modules/next/dist/bin/next', 'dev', '--hostname', '127.0.0.1'],
    typecheck: ['node_modules/typescript/bin/tsc', '--noEmit'],
    lint: ['node_modules/eslint/bin/eslint.js', 'src', 'tests', 'e2e', 'homologation'],
    test: ['node_modules/vitest/vitest.mjs', 'run', '--maxWorkers=1', '--testTimeout=15000'],
    build: ['node_modules/next/dist/bin/next', 'build', '--webpack'],
    e2e: ['node_modules/@playwright/test/cli.js', 'test'],
    browsers: ['node_modules/@playwright/test/cli.js', 'install', 'chromium', 'webkit']
  };
  const mode = process.argv[2], extra = process.argv.slice(3);
  const modes = mode === 'check' ? ['typegen', 'typecheck', 'lint', 'test', 'build'] : mode === 'typecheck' ? ['typegen', 'typecheck'] : [mode];
  if (modes.some(name => !commands[name]) || mode === 'check' && extra.length) {
    console.error('Use dev, check, typecheck, lint, test, build, e2e ou browsers.'); process.exit(1);
  }
  const env = localEnvironment(root, process.env, process.execPath);
  if (mode === 'e2e') env.CI = '1';
  const logs = join(root, '.tmp/local'); mkdirSync(logs, { recursive: true });
  for (const name of modes) {
    const log = createWriteStream(join(logs, name + '.log'), { flags: 'w' });
    const code = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [...commands[name], ...extra], { cwd: root, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
      child.stdout.on('data', data => { process.stdout.write(data); log.write(data); });
      child.stderr.on('data', data => { process.stderr.write(data); log.write(data); });
      child.on('error', reject); child.on('close', resolve);
      const stop = signal => child.kill(signal);
      const interrupt = () => stop('SIGINT'), terminate = () => stop('SIGTERM');
      process.once('SIGINT', interrupt); process.once('SIGTERM', terminate);
      child.once('close', () => { process.removeListener('SIGINT', interrupt); process.removeListener('SIGTERM', terminate); });
    }).catch(error => { console.error(error.message); return 1; });
    await new Promise(resolve => log.end(resolve));
    if (code !== 0) { process.exitCode = code ?? 1; break; }
  }
}
