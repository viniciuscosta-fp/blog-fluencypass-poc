import { expect, test } from '@playwright/test';
import { rssArticlePaths, sitemapEntries } from '../feeds';

// Fixtures: exemplo-rascunho tem draft: true e exemplo-vocabulario-10 tem noindex: true.

test.describe('sitemap e RSS com fixtures', () => {
  test('sitemap não tem rascunho, artigo noindex nem categorias vazias', async ({ request }) => {
    const paths = (await sitemapEntries(request)).map((e) => e.path);
    expect(paths).toContain('/exemplo-artigo-completo/');
    expect(paths).toContain('/category/vocabulario/page/2/');
    expect(paths).not.toContain('/exemplo-rascunho/');
    expect(paths).not.toContain('/exemplo-vocabulario-10/');
    expect(paths).not.toContain('/category/expressoes/');
    expect(paths).not.toContain('/category/gramatica/');
  });

  test('o artigo com updatedDate usa essa data no lastmod', async ({ request }) => {
    const entry = (await sitemapEntries(request)).find((e) => e.path === '/exemplo-artigo-completo/');
    expect(entry?.lastmod).toBe('2026-12-04T00:00:00.000Z');
  });

  test('RSS não tem rascunho nem artigo noindex', async ({ request }) => {
    const paths = await rssArticlePaths(request);
    expect(paths).toContain('/exemplo-artigo-completo/');
    expect(paths).not.toContain('/exemplo-rascunho/');
    expect(paths).not.toContain('/exemplo-vocabulario-10/');
    expect(paths).toHaveLength(10);
  });

  test('artigo noindex continua publicado, com noindex próprio', async ({ page }) => {
    const response = await page.goto('/exemplo-vocabulario-10/');
    expect(response?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"][data-page-noindex]')).toHaveCount(1);
  });
});
