import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4175'
const channel = process.env.ACADEMY_BROWSER_CHANNEL || (process.platform === 'win32' ? 'msedge' : 'chromium')

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  use: { baseURL, browserName: 'chromium', channel, actionTimeout: 10_000, trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4175 --strictPort',
    url: baseURL,
    timeout: 120_000,
    reuseExistingServer: false,
  },
})
