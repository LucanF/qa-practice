import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: process.env.SOLUTIONS ? '.solutions' : 'tests',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4300', trace: 'retain-on-failure' },
  webServer: { command: 'node ../scripts/sandbox-server.mjs', url: 'http://localhost:4300/api/v1/health', reuseExistingServer: true },
});
