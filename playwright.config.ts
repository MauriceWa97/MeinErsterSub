import { defineConfig } from '@playwright/test'

/**
 * E2E-Tests laufen gegen die gebauten Einzeldateien (file://), genau wie die Windows-Version.
 * Vorher: npm run build:alle
 * Browser: lokal installiertes Google Chrome (channel "chrome"). WebKit/Safari und Edge sind
 * vorbereitet (Projekte unten), werden aber nur ausgeführt, wenn die Browser installiert sind:
 *   npx playwright install webkit msedge   und dann   npx playwright test --project=webkit-iphone
 */
const viewports = {
  'kleines-smartphone': { width: 360, height: 640 },
  'grosses-smartphone': { width: 430, height: 932 },
  tablet: { width: 820, height: 1180 },
  'windows-pc': { width: 1366, height: 768 },
}

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  retries: 1,
  fullyParallel: true,
  reporter: [['list'], ['json', { outputFile: 'test-results/e2e-ergebnis.json' }]],
  use: { locale: 'de-DE', timezoneId: 'Europe/Berlin', acceptDownloads: true },
  projects: [
    ...Object.entries(viewports).map(([name, viewport]) => ({
      name: `chrome-${name}`,
      use: { channel: 'chrome', viewport, isMobile: viewport.width < 800, hasTouch: viewport.width < 800 },
    })),
    { name: 'webkit-iphone', use: { browserName: 'webkit' as const, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'edge-pc', use: { channel: 'msedge', viewport: viewports['windows-pc'] } },
  ],
})
