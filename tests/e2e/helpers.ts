import { expect, type Page } from '@playwright/test';

export async function jsonLdBlocks(page: Page): Promise<Record<string, unknown>[]> {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  return raw.flatMap((text) => {
    const parsed: unknown = JSON.parse(text);
    return (Array.isArray(parsed) ? parsed : [parsed]) as Record<string, unknown>[];
  });
}

export async function jsonLdTypes(page: Page): Promise<string[]> {
  return (await jsonLdBlocks(page)).map((block) => String(block['@type']));
}

/** SEO mínimo exigido em toda página pelo CLAUDE.md. */
export async function expectBaseSeo(page: Page): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('title')).toHaveCount(1);
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(canonical).toMatch(/^https:\/\/[^/]+\/(.*\/)?$/);
  await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
}

/** Nenhum script executável: só JSON-LD é permitido. */
export async function expectNoExecutableScripts(page: Page): Promise<void> {
  const types = await page.locator('script').evaluateAll((scripts) =>
    scripts.map((script) => script.getAttribute('type') ?? ''),
  );
  expect(types.filter((type) => type !== 'application/ld+json')).toEqual([]);
}

export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}
