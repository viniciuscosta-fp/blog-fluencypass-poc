interface RelatablePost {
  id: string;
  data: { category: { id: string }; tags: string[]; pubDate: Date };
}

/**
 * Até `limit` artigos relacionados: mesma categoria vale 2, cada tag em comum vale 1.
 * Sem pontuação suficiente, completa com os mais recentes. Nunca inclui o próprio artigo.
 */
export function relatedPosts<T extends RelatablePost>(current: T, candidates: readonly T[], limit = 3): T[] {
  const currentTags = new Set(current.data.tags.map((tag) => tag.toLowerCase()));
  const score = (post: T) =>
    (post.data.category.id === current.data.category.id ? 2 : 0) +
    post.data.tags.filter((tag) => currentTags.has(tag.toLowerCase())).length;

  return candidates
    .filter((post) => post.id !== current.id)
    .map((post) => ({ post, score: score(post) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf() ||
        a.post.id.localeCompare(b.post.id),
    )
    .slice(0, limit)
    .map(({ post }) => post);
}
