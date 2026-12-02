import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig, devices } from '@playwright/test'

const testServer = new URL('http://127.0.0.1:4173')

export default defineConfig({
  testDir: './src',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  // Bound browser resource use so the full suite stays reliable on developer machines.
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: 'list',
  outputDir: join(tmpdir(), 'messenger-playwright-results'),
  use: {
    baseURL: testServer.origin,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } },
    },
  ],
  webServer: {
    command: `pnpm run dev --host ${testServer.hostname} --port ${testServer.port} --strictPort`,
    url: testServer.origin,
    reuseExistingServer: false,
    env: {
      VITE_API_HOST: testServer.hostname,
      VITE_API_PORT: testServer.port,
    },
  },
})
