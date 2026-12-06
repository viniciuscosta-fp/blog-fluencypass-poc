import { expect, test } from '@playwright/test';

// Campanhas de tests/fixtures/campaigns/ com datas fixas (2020, 2026 a 2099, 2099),
// para o resultado não depender do dia em que o teste roda.

test.describe('faixa de campanha', () => {
  test('artigo de Vocabulário mostra a campanha da categoria (maior prioridade)', async ({ page }) => {
    await page.goto('/exemplo-artigo-completo/');
    const band = page.getByRole('complementary', { name: 'Campanha' });
    await expect(band).toHaveCount(1);
    await expect(band).toContainText('Campanha de teste de vocabulário');
    const cta = band.getByRole('link', { name: 'Ver campanha de vocabulário' });
    await expect(cta).toHaveAttribute('href', /^https:\/\//);
  });

  test('artigo de outra categoria mostra a campanha geral', async ({ page }) => {
    await page.goto('/exemplo-carreira-01/');
    const band = page.getByRole('complementary', { name: 'Campanha' });
    await expect(band).toContainText('Campanha de teste geral');
  });

  test('campanhas expiradas e futuras nunca aparecem, mesmo com prioridade maior', async ({ page }) => {
    for (const path of ['/exemplo-artigo-completo/', '/exemplo-carreira-01/']) {
      await page.goto(path);
      await expect(page.locator('main')).not.toContainText('Campanha de teste expirada');
      await expect(page.locator('main')).not.toContainText('Campanha de teste futura');
    }
  });

  test('a faixa não aparece nas listagens', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('complementary', { name: 'Campanha' })).toHaveCount(0);
  });
});
