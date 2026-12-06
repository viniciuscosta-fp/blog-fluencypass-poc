import type { APIRoute } from 'astro';
import { SITE_ENV } from 'astro:env/server';
import { robotsTxt } from '../lib/seo';

// O sitemap entra na Fase 6; até lá, nenhum build do POC é production.
export const GET = (() =>
  new Response(robotsTxt(SITE_ENV), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })) satisfies APIRoute;
