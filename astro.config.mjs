// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';
import { parseSiteUrl } from './src/lib/site-url.ts';

// URL pública do deploy, definida nas variáveis de build do Workers Builds.
const site = parseSiteUrl(process.env.SITE_URL || 'https://blog-fluencypass-poc.example.workers.dev');

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  prerenderConflictBehavior: 'error',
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
