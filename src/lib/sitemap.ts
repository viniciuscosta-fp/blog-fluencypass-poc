export interface SitemapDecision {
  exclude: boolean;
  lastmod?: string;
}

/**
 * Decide se uma página gerada entra no sitemap a partir do próprio HTML.
 * O SeoHead marca com `data-page-noindex` o noindex que vem da página (artigo com
 * `noindex: true`, categoria vazia, 404). O noindex do ambiente (SITE_ENV) não tem a
 * marca, então não esvazia o sitemap.
 */
export function sitemapEntryFromHtml(html: string): SitemapDecision {
  const exclude = /<meta\b[^>]*\bdata-page-noindex\b[^>]*>/i.test(html);
  const modified = html.match(/<meta\b[^>]*property="article:modified_time"[^>]*content="([^"]+)"/i)?.[1];
  return modified ? { exclude, lastmod: modified } : { exclude };
}

/** Caminho do index.html gerado para uma URL do site (build.format: 'directory'). */
export function htmlPathForUrl(url: string, outDir: string): string {
  const pathname = new URL(url).pathname;
  const base = outDir.endsWith('/') ? outDir.slice(0, -1) : outDir;
  return `${base}${pathname.endsWith('/') ? pathname : `${pathname}/`}index.html`;
}
