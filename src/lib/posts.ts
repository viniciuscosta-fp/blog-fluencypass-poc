interface PostLike {
  id: string;
  data: { draft: boolean; pubDate: Date };
}

/** Rascunhos nunca entram no build. */
export function isPublished(post: PostLike): boolean {
  return !post.data.draft;
}

/** Mais recentes primeiro; empate resolvido pelo id para a ordem ser estável. */
export function sortByDateDesc<T extends PostLike>(posts: readonly T[]): T[] {
  return [...posts].sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf() || a.id.localeCompare(b.id),
  );
}

/** Artigos ficam na raiz, com barra final: /{slug}/ */
export function postPath(id: string): string {
  return `/${id}/`;
}

export function categoryPath(id: string): string {
  return `/category/${id}/`;
}

export function publishedSorted<T extends PostLike>(posts: readonly T[]): T[] {
  return sortByDateDesc(posts.filter(isPublished));
}
