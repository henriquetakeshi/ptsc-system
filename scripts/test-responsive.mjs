import { spawn } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const profiles = JSON.parse(await readFile(new URL('../e2e/responsive-profiles.json', import.meta.url), 'utf8'));
const requested = process.argv.slice(2);
const selected = requested.length ? profiles.filter(p => requested.includes(p.name)) : profiles;
if (!selected.length || requested.some(name => !profiles.some(p => p.name === name))) {
  console.error(`Choose profiles from: ${profiles.map(p => p.name).join(', ')}`);
  process.exit(1);
}

const results = [];
for (const profile of selected) {
  console.log(`\nResponsive validation: ${profile.name} (${profile.width} × ${profile.height})`);
  const code = await new Promise((done, reject) => {
    const child = spawn(process.execPath, [resolve('node_modules/@playwright/test/cli.js'), 'test', '--config=playwright.responsive.config.ts'], {
      env: { ...process.env, PTSC_RESPONSIVE_PROFILE: profile.name },
      stdio: 'inherit',
      windowsHide: true
    });
    child.once('error', reject);
    child.once('exit', done);
  });
  results.push({ ...profile, exitCode: code });
  // Failures keep their per-profile trace, screenshots and JSON; independent profiles still run.
}
await mkdir('test-results/responsive', { recursive: true });
await writeFile('test-results/responsive/summary.json', JSON.stringify({ at: new Date().toISOString(), profiles: results }, null, 2));
console.table(results.map(({ name, width, height, exitCode }) => ({ profile: name, viewport: `${width}x${height}`, result: exitCode === 0 ? 'passed' : 'failed' })));
if (results.some(p => p.exitCode !== 0)) process.exitCode = 1;
