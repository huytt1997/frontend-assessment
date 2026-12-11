import { defineConfig, devices } from '@playwright/test'
import { E2E_API_BASE } from './e2e/support/mockBackend'

// `vite preview` port for the e2e suite. E2E_PORT overrides it when another preview is already running.
const DEFAULT_E2E_PORT = 4173
const PORT = Number(process.env.E2E_PORT ?? DEFAULT_E2E_PORT)
const BASE_URL = `http://localhost:${PORT}`

const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const TABLET_VIEWPORT = { width: 820, height: 1180 }
// `@touch` tests also run on the phone and tablet projects; `@touch-only` tests run only there.
const TOUCH_TAG = /@touch/
const TOUCH_ONLY_TAG = /@touch-only/

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: { baseURL: BASE_URL, trace: 'on-first-retry' },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: DESKTOP_VIEWPORT },
      grepInvert: TOUCH_ONLY_TAG,
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
      grep: TOUCH_TAG,
    },
    {
      name: 'tablet',
      use: {
        browserName: 'chromium',
        viewport: TABLET_VIEWPORT,
        hasTouch: true,
        isMobile: true,
      },
      grep: TOUCH_TAG,
    },
  ],
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    env: { VITE_API_BASE_URL: E2E_API_BASE },
  },
})
