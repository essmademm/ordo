// Сквозные тесты (QA): запускают приложение в локальном режиме и проверяют главные сценарии
const {defineConfig, devices} = require('@playwright/test');
module.exports = defineConfig({
  testDir: 'tests/e2e', timeout: 30000, retries: process.env.CI ? 1 : 0, reporter: process.env.CI ? [['github'], ['html', {open:'never'}]] : 'list',
  use: {baseURL: 'http://localhost:4173', trace: 'retain-on-failure', serviceWorkers: 'block', ...(process.env.CHROME_PATH ? {launchOptions:{executablePath:process.env.CHROME_PATH}} : {})},
  webServer: {command: 'node scripts/serve.mjs 4173', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI},
  projects: [{name: 'desktop', use: {...devices['Desktop Chrome']}}, {name: 'mobile', use: {...devices['Pixel 7']}}]
});
