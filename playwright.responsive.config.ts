import { defineConfig, devices } from '@playwright/test';
import profiles from './e2e/responsive-profiles.json' with { type: 'json' };

const profileName = process.env.PTSC_RESPONSIVE_PROFILE ?? 'chromium-desktop';
const profile = profiles.find(p => p.name === profileName);
if (!profile || !devices[profile.device]) throw new Error(`Unknown responsive profile: ${profileName}`);
const directory = `test-results/responsive/${profile.name}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 90000,
  outputDir: `${directory}/artifacts`,
  reporter: [['list'], ['json', { outputFile: `${directory}/results.json` }]],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'pt-BR'
  },
  projects: [{
    name: profile.name,
    metadata: { responsive: true },
    use: {
      ...devices[profile.device],
      browserName: profile.browser === 'webkit' ? 'webkit' : 'chromium',
      viewport: { width: profile.width, height: profile.height }
    }
  }],
  // A fresh process for each profile keeps fixtures/OTP limits isolated without disabling protection.
  webServer: {
    command: 'node node_modules/next/dist/bin/next dev --hostname 127.0.0.1',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: false,
    env: { DEMO_MODE: 'true' },
    timeout: 120000
  }
});
