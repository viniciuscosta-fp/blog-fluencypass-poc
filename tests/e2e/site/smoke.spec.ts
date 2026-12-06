import { expect, test } from '@playwright/test';
import { expectBaseSeo, expectNoExecutableScripts, jsonLdTypes } from '../helpers';

// Site real (dist/). Conteúdo de teste nunca pode aparecer aqui.

test.describe('home', () => {
  test('tem SEO básico, noindex e faixa de POC', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expectBaseSeo(page);
    await expect(page).toHaveTitle(/Blog Fluencypass/);

    // Nenhum build do POC é production: sempre noindex.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    expect(await jsonLdTypes(page)).toEqual(expect.arrayContaining(['Organization', 'WebSite']));
    await expect(page.getByText('Prova de conceito interna. Este não é o blog oficial da Fluencypass.').first()).toBeVisible();
    await expectNoExecutableScripts(page);
  });

  test('skip link leva ao conteúdo', async ({ page, isMobile }) => {
    test.skip(isMobile, 'navegação por teclado verificada no desktop');
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#conteudo$/);
  });

  test('fontes são servidas pelo próprio site', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).hostname !== 'localhost') external.push(request.url());
    });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    expect(external).toEqual([]);
  });
});

test.describe('conteúdo de teste', () => {
  test('nenhum artigo de fixture vaza para o build real', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.locator('body')).not.toContainText('Exemplo:');
    await page.goto('/category/vocabulario/');
    await expect(page.locator('body')).not.toContainText('Exemplo:');
    expect((await request.get('/exemplo-artigo-completo/')).status()).toBe(404);
  });
});

test.describe('robots.txt', () => {
  test('bloqueia todos os robôs fora de production', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain('User-agent: *');
    expect(body).toContain('Disallow: /');
    expect(body).not.toMatch(/^Allow:/m);
  });
});

test.describe('404', () => {
  test('URL inexistente responde 404 com noindex', async ({ page }) => {
    const response = await page.goto('/pagina-que-nao-existe/');
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('Página não encontrada');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  });
});
