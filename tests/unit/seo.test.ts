import { describe, expect, it } from 'vitest';
import {
  absoluteUrl,
  blogPostingJsonLd,
  breadcrumbJsonLd,
  canonicalUrl,
  isIndexable,
  normalizePath,
  organizationJsonLd,
  pageTitle,
  robotsContent,
  robotsTxt,
  serializeJsonLd,
  webSiteJsonLd,
} from '../../src/lib/seo';

const SITE = 'https://blog.exemplo.dev';

describe('normalizePath', () => {
  it('adiciona barra inicial e final', () => {
    expect(normalizePath('story-ou-stories')).toBe('/story-ou-stories/');
    expect(normalizePath('/story-ou-stories')).toBe('/story-ou-stories/');
  });

  it('mantém a raiz', () => {
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('')).toBe('/');
  });

  it('remove query e hash', () => {
    expect(normalizePath('/page/2/?utm_source=x#topo')).toBe('/page/2/');
  });

  it('não adiciona barra a arquivos com extensão', () => {
    expect(normalizePath('/rss.xml')).toBe('/rss.xml');
  });
});

describe('canonicalUrl', () => {
  it('gera URL absoluta com barra final', () => {
    expect(canonicalUrl(SITE, '/story-ou-stories')).toBe('https://blog.exemplo.dev/story-ou-stories/');
  });

  it('funciona com site do tipo URL e com a raiz', () => {
    expect(canonicalUrl(new URL(SITE), '/')).toBe('https://blog.exemplo.dev/');
  });

  it('paginação aponta para ela mesma', () => {
    expect(canonicalUrl(SITE, '/category/gramatica/page/2/')).toBe(
      'https://blog.exemplo.dev/category/gramatica/page/2/',
    );
  });

  it('usa o override do frontmatter quando existe', () => {
    expect(canonicalUrl(SITE, '/artigo/', 'https://outra.fonte.dev/original/')).toBe(
      'https://outra.fonte.dev/original/',
    );
  });

  it('ignora query string do caminho atual', () => {
    expect(canonicalUrl(SITE, '/artigo/?ref=newsletter')).toBe('https://blog.exemplo.dev/artigo/');
  });
});

describe('absoluteUrl', () => {
  it('resolve caminho relativo contra o site', () => {
    expect(absoluteUrl(SITE, '/_astro/capa.webp')).toBe('https://blog.exemplo.dev/_astro/capa.webp');
  });

  it('mantém URL já absoluta', () => {
    expect(absoluteUrl(SITE, 'https://cdn.exemplo.dev/x.png')).toBe('https://cdn.exemplo.dev/x.png');
  });
});

describe('pageTitle', () => {
  it('adiciona o nome do blog', () => {
    expect(pageTitle('Story ou stories?')).toBe('Story ou stories? | Blog Fluencypass');
  });

  it('não duplica o nome do blog', () => {
    expect(pageTitle('Blog Fluencypass')).toBe('Blog Fluencypass');
    expect(pageTitle()).toBe('Blog Fluencypass');
  });
});

describe('indexação por ambiente', () => {
  it('só indexa em production sem noindex', () => {
    expect(isIndexable('production')).toBe(true);
    expect(robotsContent('production')).toBeUndefined();
  });

  it.each(['development', 'preview', 'staging', 'Production', '', undefined])(
    'gera noindex para SITE_ENV=%s',
    (env) => {
      expect(isIndexable(env)).toBe(false);
      expect(robotsContent(env)).toBe('noindex, nofollow');
    },
  );

  it('respeita noindex da página mesmo em production', () => {
    expect(robotsContent('production', true)).toBe('noindex, nofollow');
  });
});

describe('robotsTxt', () => {
  it.each(['preview', 'development', '', undefined])('bloqueia tudo com SITE_ENV=%s', (env) => {
    expect(robotsTxt(env)).toBe('User-agent: *\nDisallow: /\n');
  });

  it('não expõe o sitemap fora de production', () => {
    expect(robotsTxt('preview', 'https://blog.exemplo.dev/sitemap-index.xml')).not.toContain('Sitemap');
  });

  it('libera em production', () => {
    expect(robotsTxt('production')).toBe('User-agent: *\nAllow: /\n');
  });

  it('inclui o sitemap em production quando informado', () => {
    expect(robotsTxt('production', 'https://blog.exemplo.dev/sitemap-index.xml')).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://blog.exemplo.dev/sitemap-index.xml\n',
    );
  });
});

describe('serializeJsonLd', () => {
  it('escapa < para impedir fechamento da tag script', () => {
    const out = serializeJsonLd({ headline: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out)).toEqual({ headline: '</script><script>alert(1)</script>' });
  });

  it('serializa listas', () => {
    expect(JSON.parse(serializeJsonLd([{ a: 1 }, { b: 2 }]))).toEqual([{ a: 1 }, { b: 2 }]);
  });
});

describe('JSON-LD', () => {
  it('Organization', () => {
    const data = organizationJsonLd();
    expect(data['@type']).toBe('Organization');
    expect(data.name).toBe('Fluencypass');
    expect(data).not.toHaveProperty('logo');
    expect(organizationJsonLd('https://blog.exemplo.dev/logo.png').logo).toBe(
      'https://blog.exemplo.dev/logo.png',
    );
  });

  it('WebSite', () => {
    const data = webSiteJsonLd(SITE);
    expect(data['@type']).toBe('WebSite');
    expect(data.url).toBe('https://blog.exemplo.dev/');
    expect(data.inLanguage).toBe('pt-BR');
  });

  it('BreadcrumbList com posições e URLs absolutas', () => {
    const data = breadcrumbJsonLd(SITE, [
      { name: 'Início', path: '/' },
      { name: 'Gramática', path: '/category/gramatica' },
    ]);
    expect(data['@type']).toBe('BreadcrumbList');
    expect(data.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Início', item: 'https://blog.exemplo.dev/' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Gramática',
        item: 'https://blog.exemplo.dev/category/gramatica/',
      },
    ]);
  });

  it('BlogPosting usa updatedDate como dateModified', () => {
    const data = blogPostingJsonLd({
      title: 'Story ou stories?',
      description: 'Descrição de teste.',
      url: 'https://blog.exemplo.dev/story-ou-stories/',
      imageUrl: 'https://blog.exemplo.dev/_astro/capa.webp',
      pubDate: new Date('2026-01-10T00:00:00Z'),
      updatedDate: new Date('2026-02-01T00:00:00Z'),
      authorName: 'Equipe Fluencypass',
      categoryName: 'Vocabulário',
      tags: ['vocabulário', 'redes sociais'],
    });
    expect(data['@type']).toBe('BlogPosting');
    expect(data.datePublished).toBe('2026-01-10T00:00:00.000Z');
    expect(data.dateModified).toBe('2026-02-01T00:00:00.000Z');
    expect(data.mainEntityOfPage).toEqual({
      '@type': 'WebPage',
      '@id': 'https://blog.exemplo.dev/story-ou-stories/',
    });
    expect(data.articleSection).toBe('Vocabulário');
    expect(data.keywords).toBe('vocabulário, redes sociais');
  });

  it('BlogPosting sem updatedDate repete a data de publicação', () => {
    const data = blogPostingJsonLd({
      title: 'T',
      description: 'D',
      url: 'https://blog.exemplo.dev/t/',
      imageUrl: 'https://blog.exemplo.dev/i.webp',
      pubDate: new Date('2026-01-10T00:00:00Z'),
      authorName: 'Equipe Fluencypass',
    });
    expect(data.dateModified).toBe(data.datePublished);
    expect(data).not.toHaveProperty('articleSection');
    expect(data).not.toHaveProperty('keywords');
  });
});
