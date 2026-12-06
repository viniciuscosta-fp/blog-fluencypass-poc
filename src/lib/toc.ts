export interface Heading {
  depth: number;
  slug: string;
  text: string;
}

export interface TocItem {
  slug: string;
  text: string;
  children: { slug: string; text: string }[];
}

/** Sumário com h2 e os h3 abaixo de cada um. h3 antes do primeiro h2 é ignorado. */
export function buildToc(headings: readonly Heading[]): TocItem[] {
  const items: TocItem[] = [];
  for (const heading of headings) {
    if (heading.depth === 2) {
      items.push({ slug: heading.slug, text: heading.text, children: [] });
    } else if (heading.depth === 3 && items.length > 0) {
      items.at(-1)!.children.push({ slug: heading.slug, text: heading.text });
    }
  }
  return items;
}
