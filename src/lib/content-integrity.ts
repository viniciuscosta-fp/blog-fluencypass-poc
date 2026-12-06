import { getCollection } from 'astro:content';
import { findBrokenReferences, type EntryWithReferences } from './content-references';

/** Falha o build se algum artigo ou campanha referenciar autor ou categoria inexistente. */
export async function assertContentReferences(): Promise<void> {
  const [posts, campaigns, authors, categories] = await Promise.all([
    getCollection('blog'),
    getCollection('campaigns'),
    getCollection('authors'),
    getCollection('categories'),
  ]);

  const available = {
    authors: new Set(authors.map((entry) => entry.id)),
    categories: new Set(categories.map((entry) => entry.id)),
  };

  const entries: EntryWithReferences[] = [
    ...posts.map((post) => ({
      collection: 'blog',
      id: post.id,
      refs: [
        { field: 'author', ...post.data.author },
        { field: 'category', ...post.data.category },
      ],
    })),
    ...campaigns.map((campaign) => ({
      collection: 'campaigns',
      id: campaign.id,
      refs: campaign.data.categories.map((ref) => ({ field: 'categories', ...ref })),
    })),
  ];

  const problems = findBrokenReferences(entries, available);
  if (problems.length > 0) {
    throw new Error(`Referências inválidas no conteúdo:\n  - ${problems.join('\n  - ')}`);
  }
}
