import { defineConfig } from 'vitest/config';
import path from 'node:path';

// Explicitly invoked only; never part of the offline check/test suite.
export default defineConfig({
  resolve: { alias: { '@': path.resolve('src'), 'server-only': path.resolve('tests/server-only.ts') } },
  test: { include: ['homologation/monday.live.ts'], environment: 'node', testTimeout: 90000 }
});
