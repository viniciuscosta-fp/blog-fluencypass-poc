// @ts-check
import { appendFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig, envField, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { parseSiteUrl } from './src/lib/site-url.ts';
import { htmlPathForUrl, sitemapEntryFromHtml } from './src/lib/sitemap.ts';
import { robotsHeaderRule } from './src/lib/headers.ts';

// URL pública do deploy, definida nas variáveis de build do Workers Builds.
const site = parseSiteUrl(process.env.SITE_URL || 'https://blog-fluencypass-poc.example.workers.dev');

// Build com fixtures usa cache próprio para o data store nunca misturar conteúdo de teste e real.
const usingFixtures = process.env.BLOG_FIXTURES === '1';

// Pasta de saída real do build (dist/ ou dist-fixtures/), conhecida só depois da config resolvida.
let outDir = fileURLToPath(new URL('./dist/', import.meta.url));

/** @returns {import('astro').AstroIntegration} */
function seoFiles() {
  return {
    name: 'blog:seo-files',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = fileURLToPath(config.outDir);
      },
      // public/_headers já foi copiado; aqui entra só a regra que depende do ambiente.
      'astro:build:done': async ({ dir }) => {
        const rule = robotsHeaderRule(process.env.SITE_ENV);
        if (rule) await appendFile(new URL('_headers', dir), rule);
      },
    },
  };
}

export default defineConfig({
  site,
  ...(usingFixtures ? { cacheDir: './node_modules/.astro-fixtures' } : {}),
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // CSS total ~4 KB gzip: embutir evita requisições que bloqueiam a renderização (cerca de 1 s de FCP em 4G lento).
    inlineStylesheets: 'always',
  },
  prerenderConflictBehavior: 'error',
  markdown: {
    // O Shiki usa estilos inline, que a CSP bloqueia. Artigos do blog não têm código; blocos ficam sem realce.
    syntaxHighlight: false,
  },
  integrations: [
    seoFiles(),
    sitemap({
      namespaces: { news: false, xhtml: false, image: false, video: false },
      // Lê o HTML gerado: sai a página com noindex próprio; artigos ganham lastmod.
      async serialize(item) {
        const html = await readFile(htmlPathForUrl(item.url, outDir), 'utf8').catch(() => '');
        const decision = sitemapEntryFromHtml(html);
        if (decision.exclude) return undefined;
        return decision.lastmod ? { ...item, lastmod: decision.lastmod } : item;
      },
    }),
  ],
  security: {
    // CSP pela API nativa: o Astro gera script-src/style-src com hashes. frame-ancestors vai no _headers.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
        "frame-src 'none'",
        'upgrade-insecure-requests',
      ],
    },
  },
  env: {
    schema: {
      // Só "production" libera indexação. Qualquer outro valor gera noindex.
      SITE_ENV: envField.string({ context: 'server', access: 'public', default: 'development' }),
    },
  },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Zalando Sans',
      cssVariable: '--font-zalando-sans',
      weights: ['200 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Instrument Sans',
      cssVariable: '--font-instrument-sans',
      weights: ['400 700'],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
  ],
});

// teste da regra de pastas (não fazer merge)
