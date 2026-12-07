import { isIndexable } from './seo';

/**
 * Regra do arquivo `_headers` da Cloudflare com X-Robots-Tag fora de production.
 * Acrescentada ao `_headers` no fim do build; a Cloudflare combina regras que casam com a mesma URL.
 */
export function robotsHeaderRule(siteEnv: string | undefined): string {
  if (isIndexable(siteEnv)) return '';
  return '\n# Gerado no build: fora de production, nada é indexado (SITE_ENV).\n/*\n  X-Robots-Tag: noindex\n';
}
