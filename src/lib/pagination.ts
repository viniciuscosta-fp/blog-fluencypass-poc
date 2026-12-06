export const PAGE_SIZE = 9;

export interface Page<T> {
  items: T[];
  current: number;
  total: number;
}

/** Divide em páginas. Lista vazia ainda gera a página 1 (estado vazio). */
export function paginate<T>(items: readonly T[], pageSize = PAGE_SIZE): Page<T>[] {
  if (pageSize < 1) throw new Error('pageSize deve ser pelo menos 1');
  const total = Math.max(1, Math.ceil(items.length / pageSize));
  return Array.from({ length: total }, (_, index) => ({
    items: items.slice(index * pageSize, (index + 1) * pageSize),
    current: index + 1,
    total,
  }));
}

/** Página 1 fica no próprio caminho base; as demais em `{base}page/{n}/`. */
export function pageUrl(basePath: string, page: number): string {
  const base = basePath.endsWith('/') ? basePath : `${basePath}/`;
  return page <= 1 ? base : `${base}page/${page}/`;
}
