import { ORGANIZATION, SITE } from './site';

type JsonLd = Record<string, unknown>;

/** Garante caminho com barra inicial e final, sem query nem hash. */
export function normalizePath(pathname: string): string {
  const clean = pathname.split(/[?#]/)[0] ?? '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  // Arquivos com extensão (rss.xml, robots.txt) não levam barra final.
  if (/\.[a-z0-9]+$/i.test(withLeading)) return withLeading;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Canonical absoluto a partir de `site` + caminho.
 * `override` só deve vir do frontmatter `canonical` (conteúdo republicado de outra fonte).
 */
export function canonicalUrl(site: URL | string, pathname: string, override?: string): string {
  if (override) return new URL(override).href;
  return new URL(normalizePath(pathname), site).href;
}

export function absoluteUrl(site: URL | string, pathOrUrl: string): string {
  return new URL(pathOrUrl, site).href;
}

export function pageTitle(title?: string): string {
  if (!title || title === SITE.name) return SITE.name;
  return `${title} | ${SITE.name}`;
}

export function isIndexable(siteEnv: string | undefined, noindex = false): boolean {
  return siteEnv === 'production' && !noindex;
}

/** Valor da meta robots, ou `undefined` quando a página pode ser indexada. */
export function robotsContent(siteEnv: string | undefined, noindex = false): string | undefined {
  return isIndexable(siteEnv, noindex) ? undefined : 'noindex, nofollow';
}

/** Conteúdo do robots.txt. Fora de production, bloqueia todos os robôs. */
export function robotsTxt(siteEnv: string | undefined, sitemapUrl?: string): string {
  if (!isIndexable(siteEnv)) {
    return 'User-agent: *\nDisallow: /\n';
  }
  const lines = ['User-agent: *', 'Allow: /'];
  if (sitemapUrl) lines.push('', `Sitemap: ${sitemapUrl}`);
  return `${lines.join('\n')}\n`;
}

/**
 * Serializa JSON-LD para dentro de <script>. Escapa `<` para impedir que um
 * texto com `</script>` feche a tag e injete HTML.
 */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function organizationJsonLd(logoUrl?: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: ORGANIZATION.name,
    url: ORGANIZATION.url,
    ...(logoUrl ? { logo: logoUrl } : {}),
  };
}

export function webSiteJsonLd(site: URL | string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: canonicalUrl(site, '/'),
    inLanguage: SITE.language,
    publisher: { '@type': 'Organization', name: ORGANIZATION.name, url: ORGANIZATION.url },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(site: URL | string, items: BreadcrumbItem[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: canonicalUrl(site, item.path),
    })),
  };
}

export interface BlogPostingInput {
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  pubDate: Date;
  updatedDate?: Date;
  authorName: string;
  categoryName?: string;
  tags?: string[];
}

export function blogPostingJsonLd(post: BlogPostingInput): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url: post.url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': post.url },
    image: [post.imageUrl],
    datePublished: post.pubDate.toISOString(),
    dateModified: (post.updatedDate ?? post.pubDate).toISOString(),
    inLanguage: SITE.language,
    author: { '@type': 'Organization', name: post.authorName },
    publisher: { '@type': 'Organization', name: ORGANIZATION.name, url: ORGANIZATION.url },
    ...(post.categoryName ? { articleSection: post.categoryName } : {}),
    ...(post.tags && post.tags.length > 0 ? { keywords: post.tags.join(', ') } : {}),
  };
}
