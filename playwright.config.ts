import { defineConfig, devices } from '@playwright/test'

// `vite preview` port for the e2e suite. E2E_PORT overrides it when another preview is already running.
const DEFAULT_E2E_PORT = 4173
const PORT = Number(process.env.E2E_PORT ?? DEFAULT_E2E_PORT)
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: { baseURL: BASE_URL, trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
  },
})
