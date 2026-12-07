import { expect, test, type Page } from '@playwright/test';
import { jsonLdTypes } from '../helpers';
import { rssArticlePaths, sitemapEntries } from '../feeds';

// Build real (dist/). Os artigos vêm do RSS: todo artigo publicado é validado, sem lista fixa.

test.describe('SEO em todo artigo', () => {
  test('cada artigo tem h1, title, description, canonical, og:image e JSON-LD válidos', async ({ page, request }) => {
    const paths = await rssArticlePaths(request);
    expect(paths.length).toBeGreaterThanOrEqual(5);

    for (const path of paths) {
      await test.step(path, async () => {
        const response = await page.goto(path);
        expect(response?.status(), path).toBe(200);
        await expect(page.locator('h1'), path).toHaveCount(1);

        const title = await page.title();
        expect(title.length, path).toBeGreaterThan(10);
        const description = await page.locator('meta[name="description"]').getAttribute('content');
        expect(description?.length ?? 0, path).toBeGreaterThanOrEqual(120);

        const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
        expect(canonical, path).toMatch(/^https:\/\/[^/]+\/.+\/$/);
        expect(new URL(canonical!).pathname, path).toBe(path);

        const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
        expect(ogImage, path).toMatch(/^https:\/\//);
        expect((await request.get(new URL(ogImage!).pathname)).status(), `${path} og:image`).toBe(200);

        // jsonLdTypes faz JSON.parse de cada bloco: falha se algum não for JSON válido.
        expect(await jsonLdTypes(page), path).toEqual(['BlogPosting', 'BreadcrumbList']);
      });
    }
  });
});

test.describe('sitemap', () => {
  test('lista artigos e categorias com conteúdo, sem páginas noindex', async ({ request }) => {
    const entries = await sitemapEntries(request);
    const paths = entries.map((e) => e.path);

    for (const article of await rssArticlePaths(request)) {
      expect(paths, article).toContain(article);
      expect(entries.find((e) => e.path === article)?.lastmod, `${article} lastmod`).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    }
    expect(paths).toContain('/');
    expect(paths).toContain('/category/vocabulario/');
    // Categoria sem artigos tem noindex e fica de fora; 404 e arquivos não são páginas do sitemap.
    expect(paths).not.toContain('/category/expressoes/');
    expect(paths.some((p) => p.includes('404'))).toBe(false);
    expect(paths).not.toContain('/rss.xml');
    expect(paths.every((p) => p.endsWith('/'))).toBe(true);
  });
});

test.describe('cabeçalhos', () => {
  test('segurança e X-Robots-Tag nas páginas', async ({ request }) => {
    const headers = (await request.get('/')).headers();
    expect(headers['x-robots-tag']).toBe('noindex');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  test('cache longo nos arquivos com hash', async ({ page, request }) => {
    await page.goto('/');
    const font = await page.locator('link[rel="preload"][as="font"]').first().getAttribute('href');
    const headers = (await request.get(font!)).headers();
    expect(headers['cache-control']).toContain('immutable');
  });
});

test.describe('CSP', () => {
  async function cspViolations(page: Page, path: string): Promise<string[]> {
    const violations: string[] = [];
    page.on('console', (message) => {
      if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
    });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    return violations;
  }

  test('meta CSP com hashes e sem unsafe-inline', async ({ page }) => {
    await page.goto('/');
    const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
    expect(csp).toMatch(/script-src 'self'( 'sha256-[^']+')*/);
    expect(csp).toMatch(/style-src 'self' 'sha256-/);
    expect(csp).toContain("default-src 'self'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
  });

  for (const path of ['/', '/story-ou-stories/', '/category/vocabulario/', '/nao-existe/']) {
    test(`nenhuma violação de CSP em ${path}`, async ({ page }) => {
      expect(await cspViolations(page, path)).toEqual([]);
      // Fontes da marca carregaram (CSP não bloqueou o @font-face embutido).
      expect(await page.evaluate(() => document.fonts.check('16px "Instrument Sans"') || [...document.fonts].some((f) => f.status === 'loaded'))).toBe(true);
    });
  }
});

test.describe('redirects 301', () => {
  for (const [from, to] of [
    ['/feed/', '/rss.xml'],
    ['/feed', '/rss.xml'],
    ['/category/dicas-de-vocabulario/', '/category/vocabulario/'],
    ['/category/ingles-para-o-trabalho/', '/category/carreira/'],
  ] as const) {
    test(`${from} -> ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(301);
      expect(response.headers()['location']).toMatch(new RegExp(`${to.replace(/[/.]/g, '\\$&')}$`));
    });
  }
});
