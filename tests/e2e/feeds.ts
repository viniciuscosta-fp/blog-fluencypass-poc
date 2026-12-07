import type { APIRequestContext } from '@playwright/test';

/** Caminhos (pathname) dos itens do RSS, que lista só artigos publicados e indexáveis. */
export async function rssArticlePaths(request: APIRequestContext): Promise<string[]> {
  const xml = await (await request.get('/rss.xml')).text();
  return [...xml.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((m) => new URL(m[1]!).pathname);
}

/** Caminhos das URLs do sitemap, seguindo o sitemap-index. */
export async function sitemapEntries(request: APIRequestContext): Promise<{ path: string; lastmod?: string }[]> {
  const index = await (await request.get('/sitemap-index.xml')).text();
  const files = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  const entries: { path: string; lastmod?: string }[] = [];
  for (const file of files) {
    const xml = await (await request.get(file)).text();
    for (const m of xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)) {
      entries.push(m[2] ? { path: new URL(m[1]!).pathname, lastmod: m[2] } : { path: new URL(m[1]!).pathname });
    }
  }
  return entries;
}
