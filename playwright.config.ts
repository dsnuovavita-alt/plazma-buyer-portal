import { defineConfig } from '@playwright/test'

// Адрес с подкаталогом проверяет загрузку ресурсов при публикации на Pages.
const baseURL = 'http://127.0.0.1:4183/plazma-buyer-portal/'
export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL,
    locale: 'ru-RU',
    browserName: process.env.PW_BROWSER === 'webkit' ? 'webkit' : 'chromium',
    contextOptions: { reducedMotion: 'reduce' },
    channel: process.env.PW_CHANNEL === 'chrome' ? 'chrome' : undefined,
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command:
      'npm run preview -- --host 127.0.0.1 --port 4183 --strictPort --base /plazma-buyer-portal/',
    url: baseURL,
    reuseExistingServer: false,
  },
})
