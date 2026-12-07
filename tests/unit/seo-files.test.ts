import { describe, expect, it } from 'vitest';
import { robotsHeaderRule } from '../../src/lib/headers';
import { htmlPathForUrl, sitemapEntryFromHtml } from '../../src/lib/sitemap';

describe('sitemapEntryFromHtml', () => {
  it('inclui página sem noindex próprio', () => {
    expect(sitemapEntryFromHtml('<head><title>x</title></head>')).toEqual({ exclude: false });
  });

  it('noindex só do ambiente não exclui', () => {
    expect(sitemapEntryFromHtml('<meta name="robots" content="noindex, nofollow">').exclude).toBe(false);
  });

  it('exclui página com noindex próprio', () => {
    expect(
      sitemapEntryFromHtml('<meta name="robots" content="noindex, nofollow" data-page-noindex>').exclude,
    ).toBe(true);
    expect(sitemapEntryFromHtml('<meta data-page-noindex="" name="robots" content="noindex, nofollow"/>').exclude).toBe(
      true,
    );
  });

  it('lê o lastmod de article:modified_time', () => {
    const html =
      '<meta property="article:published_time" content="2026-12-01T00:00:00.000Z"><meta property="article:modified_time" content="2026-12-04T00:00:00.000Z">';
    expect(sitemapEntryFromHtml(html)).toEqual({ exclude: false, lastmod: '2026-12-04T00:00:00.000Z' });
  });
});

describe('htmlPathForUrl', () => {
  it('mapeia a URL para o index.html da pasta', () => {
    expect(htmlPathForUrl('https://blog.exemplo.dev/story-ou-stories/', '/x/dist/')).toBe(
      '/x/dist/story-ou-stories/index.html',
    );
    expect(htmlPathForUrl('https://blog.exemplo.dev/', '/x/dist')).toBe('/x/dist/index.html');
    expect(htmlPathForUrl('https://blog.exemplo.dev/category/vocabulario', '/x/dist')).toBe(
      '/x/dist/category/vocabulario/index.html',
    );
  });
});

describe('robotsHeaderRule', () => {
  it('fora de production adiciona X-Robots-Tag em todas as URLs', () => {
    for (const env of ['preview', 'development', '', undefined]) {
      const rule = robotsHeaderRule(env);
      expect(rule).toContain('/*\n  X-Robots-Tag: noindex\n');
    }
  });

  it('em production não adiciona nada', () => {
    expect(robotsHeaderRule('production')).toBe('');
  });
});
