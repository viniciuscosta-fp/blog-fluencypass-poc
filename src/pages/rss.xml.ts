import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '../lib/site';
import { postPath } from '../lib/posts';
import { categoryOf, getCategoryMap, getPublishedPosts } from '../lib/queries';

// Rascunhos já ficam fora de getPublishedPosts; artigos com noindex também saem do feed.
export const GET = (async (context) => {
  const [posts, categories] = await Promise.all([getPublishedPosts(), getCategoryMap()]);
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site!,
    trailingSlash: true,
    customData: '<language>pt-BR</language>',
    items: posts
      .filter((post) => !post.data.noindex)
      .map((post) => ({
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.pubDate,
        link: postPath(post.id),
        categories: [categoryOf(post, categories).data.name],
      })),
  });
}) satisfies APIRoute;
