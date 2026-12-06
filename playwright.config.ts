import { defineConfig, devices } from '@playwright/test';

const SITE_PORT = 8787;
const FIXTURES_PORT = 8788;

const desktop = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } };
const mobile = { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } };

// Dois servidores, ambos com o wrangler (respeita _redirects, _headers e a página 404):
// - site: o build real em dist/ (o `npm run verify` roda `npm run build` antes)
// - template: build com os artigos fictícios de tests/fixtures/, em dist-fixtures/
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'site-desktop', testMatch: 'site/**/*.spec.ts', use: { ...desktop, baseURL: `http://localhost:${SITE_PORT}` } },
    { name: 'site-mobile', testMatch: 'site/**/*.spec.ts', use: { ...mobile, baseURL: `http://localhost:${SITE_PORT}` } },
    {
      name: 'template-desktop',
      testMatch: 'template/**/*.spec.ts',
      use: { ...desktop, baseURL: `http://localhost:${FIXTURES_PORT}` },
    },
    {
      name: 'template-mobile',
      testMatch: 'template/**/*.spec.ts',
      use: { ...mobile, baseURL: `http://localhost:${FIXTURES_PORT}` },
    },
  ],
  webServer: [
    {
      command: `npm run preview -- --port ${SITE_PORT}`,
      url: `http://localhost:${SITE_PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: `npm run build:fixtures && npx wrangler dev --assets dist-fixtures --port ${FIXTURES_PORT} --inspector-port 9230`,
      url: `http://localhost:${FIXTURES_PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
});
