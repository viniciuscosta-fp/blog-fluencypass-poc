import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const SLUG_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:md|ya?ml)$/;

/**
 * O id de cada entrada é o nome do arquivo. Em vez de deixar o Astro
 * normalizar nomes fora do padrão em silêncio, o build falha com instrução.
 */
function slugFromFile({ entry }: { entry: string }): string {
  if (!SLUG_FILE.test(entry)) {
    throw new Error(
      `Nome de arquivo inválido: "${entry}". Use só letras minúsculas sem acento, números e hífens (ex.: story-ou-stories.md).`,
    );
  }
  return entry.replace(/\.(?:md|ya?ml)$/, '');
}

const httpsUrl = z.url({ protocol: /^https$/, error: 'Use uma URL completa começando com https://' });

// Artigos e campanhas fictícios de teste entram só quando o build roda com BLOG_FIXTURES=1 (E2E e screenshots).
const FIXTURES = process.env.BLOG_FIXTURES === '1';
const BLOG_BASE = FIXTURES ? './tests/fixtures/blog' : './src/content/blog';
const CAMPAIGNS_BASE = FIXTURES ? './tests/fixtures/campaigns' : './src/content/campaigns';

const blog = defineCollection({
  loader: glob({ base: BLOG_BASE, pattern: '**/*.md', generateId: slugFromFile }),
  schema: ({ image }) =>
    z
      .object({
        title: z
          .string()
          .min(1, { error: 'title é obrigatório' })
          .max(70, { error: 'title deve ter no máximo 70 caracteres (ideal até 60)' }),
        description: z
          .string()
          .min(120, { error: 'description deve ter entre 120 e 160 caracteres (está curta)' })
          .max(160, { error: 'description deve ter entre 120 e 160 caracteres (está longa)' }),
        pubDate: z.coerce.date({ error: 'pubDate deve ser uma data no formato AAAA-MM-DD' }),
        updatedDate: z.coerce.date({ error: 'updatedDate deve ser uma data no formato AAAA-MM-DD' }).optional(),
        author: reference('authors'),
        category: reference('categories'),
        tags: z.array(z.string().min(1)).max(5, { error: 'use no máximo 5 tags' }).default([]),
        heroImage: image().optional(),
        heroAlt: z.string().min(1).optional(),
        canonical: httpsUrl.optional(),
        noindex: z.boolean().default(false),
        draft: z.boolean().default(false),
        faq: z
          .array(z.object({ question: z.string().min(1), answer: z.string().min(1) }))
          .optional(),
      })
      .refine((data) => !data.heroImage || Boolean(data.heroAlt), {
        error: 'heroAlt é obrigatório quando houver heroImage',
        path: ['heroAlt'],
      }),
});

const authors = defineCollection({
  loader: glob({ base: './src/content/authors', pattern: '**/*.{yaml,yml}', generateId: slugFromFile }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(1),
      role: z.string().min(1),
      bio: z.string().max(200, { error: 'bio deve ter no máximo 200 caracteres' }),
      avatar: image().optional(),
    }),
});

const categories = defineCollection({
  loader: glob({ base: './src/content/categories', pattern: '**/*.{yaml,yml}', generateId: slugFromFile }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(1),
      description: z.string().min(1),
      defaultImage: image(),
      defaultImageAlt: z.string().min(1, { error: 'defaultImageAlt é obrigatório' }),
      order: z.number().int(),
    }),
});

const campaigns = defineCollection({
  loader: glob({ base: CAMPAIGNS_BASE, pattern: '**/*.{yaml,yml}', generateId: slugFromFile }),
  schema: ({ image }) =>
    z
      .object({
        type: z.enum(['article-cta'], { error: 'type aceita apenas "article-cta" no POC' }),
        title: z.string().min(1).max(80, { error: 'title deve ter no máximo 80 caracteres' }),
        text: z.string().max(200, { error: 'text deve ter no máximo 200 caracteres' }).optional(),
        ctaLabel: z.string().min(1),
        ctaUrl: httpsUrl,
        image: image().optional(),
        imageAlt: z.string().min(1).optional(),
        startDate: z.coerce.date({ error: 'startDate deve ser uma data no formato AAAA-MM-DD' }),
        endDate: z.coerce.date({ error: 'endDate deve ser uma data no formato AAAA-MM-DD' }),
        categories: z.array(reference('categories')).default([]),
        priority: z.number().int().default(0),
      })
      .refine((data) => !data.image || Boolean(data.imageAlt), {
        error: 'imageAlt é obrigatório quando houver image',
        path: ['imageAlt'],
      })
      .refine((data) => data.endDate >= data.startDate, {
        error: 'endDate deve ser igual ou posterior a startDate',
        path: ['endDate'],
      }),
});

export const collections = { blog, authors, categories, campaigns };
