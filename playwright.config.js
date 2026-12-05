import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    { name: 'chrome', use: { channel: 'chrome' } },
    { name: 'firefox', testMatch: ['**/catalog-sort.spec.js', '**/choice-menu.spec.js', '**/social-shell.spec.js'], use: { browserName: 'firefox' } },
  ],
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
});
