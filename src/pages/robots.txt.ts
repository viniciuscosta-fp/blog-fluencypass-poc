import type { APIRoute } from 'astro';
import { SITE_ENV } from 'astro:env/server';
import { robotsTxt } from '../lib/seo';

// O sitemap só é anunciado em production; fora dele o robots.txt bloqueia tudo.
export const GET = (({ site }) =>
  new Response(robotsTxt(SITE_ENV, new URL('sitemap-index.xml', site).href), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })) satisfies APIRoute;
