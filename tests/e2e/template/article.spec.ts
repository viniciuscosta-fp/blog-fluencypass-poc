import { expect, test } from '@playwright/test';
import {
  expectBaseSeo,
  expectNoExecutableScripts,
  expectNoHorizontalOverflow,
  jsonLdBlocks,
  jsonLdTypes,
} from '../helpers';

const ARTICLE = '/exemplo-artigo-completo/';

test.describe('artigo', () => {
  test.beforeEach(async ({ page }) => {
    const response = await page.goto(ARTICLE);
    expect(response?.status()).toBe(200);
  });

  test('SEO e JSON-LD', async ({ page }) => {
    await expectBaseSeo(page);
    await expect(page.locator('h1')).toHaveText('Exemplo: artigo completo para testar o layout');
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toMatch(/^https:\/\/.+\.jpg$/);

    expect(await jsonLdTypes(page)).toEqual(['BlogPosting', 'BreadcrumbList']);
    const [posting] = await jsonLdBlocks(page);
    expect(posting?.headline).toBe('Exemplo: artigo completo para testar o layout');
    expect(posting?.dateModified).toBe('2026-12-04T00:00:00.000Z');
  });

  test('estrutura: breadcrumb, byline, imagem, sumário, FAQ, autor e relacionados', async ({ page }) => {
    const breadcrumb = page.getByRole('navigation', { name: 'Trilha de navegação' });
    await expect(breadcrumb.getByRole('link')).toHaveText(['Início', 'Vocabulário']);

    await expect(page.getByText('Por Equipe Fluencypass')).toBeVisible();
    await expect(page.getByText(/Leitura de \d+ min/)).toBeVisible();
    await expect(page.locator('time[datetime="2026-11-30"]').first()).toBeVisible();

    const hero = page.locator('img.hero');
    await expect(hero).toHaveAttribute('loading', 'eager');
    await expect(hero).toHaveAttribute('fetchpriority', 'high');
    await expect(hero).toHaveAttribute('alt', /.+/);

    const tocLinks = page.getByRole('navigation', { name: 'Neste artigo' }).getByRole('link');
    expect(await tocLinks.count()).toBeGreaterThan(1);
    for (const href of await tocLinks.evaluateAll((links) => links.map((l) => l.getAttribute('href')))) {
      await expect(page.locator(`[id="${href!.slice(1)}"]`)).toHaveCount(1);
    }

    await expect(page.getByRole('heading', { name: 'Perguntas frequentes' })).toBeVisible();
    await expect(page.getByText('Este artigo é real?')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Sobre o autor' })).toContainText('Equipe editorial');

    const related = page.getByRole('region', { name: 'Leia também' }).getByRole('link');
    await expect(related).toHaveCount(3);
    const hrefs = await related.evaluateAll((links) => links.map((l) => l.getAttribute('href')));
    expect(hrefs).not.toContain(ARTICLE);
  });

  test('todas as imagens têm alt e só a principal é eager', async ({ page }) => {
    const images = await page.locator('main img').evaluateAll((imgs) =>
      imgs.map((img) => ({ alt: img.getAttribute('alt'), loading: img.getAttribute('loading'), hero: img.classList.contains('hero') })),
    );
    for (const image of images) {
      expect(image.alt).not.toBeNull();
      expect(image.loading).toBe(image.hero ? 'eager' : 'lazy');
    }
  });

  test('zero JavaScript e sem rolagem horizontal', async ({ page }) => {
    await expectNoExecutableScripts(page);
    await expectNoHorizontalOverflow(page);
  });
});

test('rascunho não é publicado', async ({ request }) => {
  expect((await request.get('/exemplo-rascunho/')).status()).toBe(404);
});
