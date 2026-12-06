import { expect, test } from '@playwright/test';
import { expectBaseSeo, expectNoExecutableScripts, expectNoHorizontalOverflow, jsonLdTypes } from '../helpers';

test.describe('home', () => {
  test('destaque, grade e paginação', async ({ page }) => {
    await page.goto('/');
    await expectBaseSeo(page);
    expect(await jsonLdTypes(page)).toEqual(['Organization', 'WebSite']);

    const featured = page.getByRole('region', { name: 'Artigo em destaque' });
    await expect(featured.getByRole('heading')).toHaveText('Exemplo: artigo completo para testar o layout');
    await expect(featured.locator('img')).toHaveAttribute('fetchpriority', 'high');

    // 11 publicados, 9 por página: destaque + 8 na grade.
    await expect(page.getByRole('region', { name: 'Mais artigos' }).getByRole('listitem')).toHaveCount(8);
    await expect(page.locator('body')).not.toContainText('rascunho que não pode aparecer');

    const pagination = page.getByRole('navigation', { name: 'Paginação' });
    await expect(pagination.locator('[aria-current="page"]')).toContainText('1');
    await expect(pagination.getByRole('link', { name: 'Próxima página' })).toHaveAttribute('href', '/page/2/');
    await expectNoExecutableScripts(page);
    await expectNoHorizontalOverflow(page);
  });

  test('página 2 tem canonical próprio e volta para a home', async ({ page, request }) => {
    const response = await page.goto('/page/2/');
    expect(response?.status()).toBe(200);
    await expectBaseSeo(page);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/page\/2\/$/);
    await expect(page.getByRole('region', { name: 'Artigos' }).getByRole('listitem')).toHaveCount(2);
    await expect(page.getByRole('link', { name: 'Página anterior' })).toHaveAttribute('href', '/');
    expect((await request.get('/page/1/')).status()).toBe(404);
  });
});

test.describe('categoria', () => {
  test('lista, breadcrumb e paginação', async ({ page }) => {
    const response = await page.goto('/category/vocabulario/');
    expect(response?.status()).toBe(200);
    await expectBaseSeo(page);
    await expect(page.locator('h1')).toHaveText('Vocabulário');
    expect(await jsonLdTypes(page)).toEqual(['BreadcrumbList']);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.getByRole('region', { name: 'Artigos' }).getByRole('listitem')).toHaveCount(9);
    await expect(page.getByRole('link', { name: 'Próxima página' })).toHaveAttribute('href', '/category/vocabulario/page/2/');
    await expectNoHorizontalOverflow(page);
  });

  test('página 2 da categoria', async ({ page }) => {
    const response = await page.goto('/category/vocabulario/page/2/');
    expect(response?.status()).toBe(200);
    await expectBaseSeo(page);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/category\/vocabulario\/page\/2\/$/);
    await expect(page.getByRole('region', { name: 'Artigos' }).getByRole('listitem')).toHaveCount(1);
  });

  test('categoria sem artigos mostra estado vazio', async ({ page }) => {
    await page.goto('/category/gramatica/');
    await expect(page.getByText('Ainda não há artigos nesta categoria.')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Paginação' })).toHaveCount(0);
  });
});

test.describe('menu', () => {
  test('mobile abre pelo teclado e os links recebem foco', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'menu de categorias em <details> só aparece no mobile');
    await page.goto('/');
    const summary = page.locator('summary', { hasText: 'Menu' });
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('details.nav-mobile')).toHaveAttribute('open', '');
    await page.keyboard.press('Tab');
    await expect(page.locator('details.nav-mobile').getByRole('link', { name: 'Vocabulário' })).toBeFocused();
  });

  test('desktop mostra as categorias e marca a atual', async ({ page, isMobile }) => {
    test.skip(isMobile, 'navegação inline só no desktop');
    await page.goto('/category/carreira/');
    const nav = page.locator('.nav-desktop');
    await expect(nav.getByRole('link')).toHaveCount(4);
    await expect(nav.getByRole('link', { name: 'Inglês para a carreira' })).toHaveAttribute('aria-current', 'page');
  });
});

test('404 com noindex e caminhos de volta', async ({ page }) => {
  const response = await page.goto('/nao-existe/');
  expect(response?.status()).toBe(404);
  await expectBaseSeo(page);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.getByRole('link', { name: 'Ir para a página inicial' })).toHaveAttribute('href', '/');
});
