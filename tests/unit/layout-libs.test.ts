import { describe, expect, it } from 'vitest';
import { formatDate, initials, isoDate } from '../../src/lib/format';
import { PAGE_SIZE, pageUrl, paginate } from '../../src/lib/pagination';
import { categoryPath, isPublished, postPath, publishedSorted, sortByDateDesc } from '../../src/lib/posts';
import { countWords, readingTime, stripMarkdown } from '../../src/lib/reading-time';
import { relatedPosts } from '../../src/lib/related-posts';
import { buildToc } from '../../src/lib/toc';

const post = (id: string, date: string, extra: { draft?: boolean; category?: string; tags?: string[] } = {}) => ({
  id,
  data: {
    draft: extra.draft ?? false,
    pubDate: new Date(`${date}T00:00:00Z`),
    category: { id: extra.category ?? 'vocabulario' },
    tags: extra.tags ?? [],
  },
});

describe('posts', () => {
  it('rascunho não é publicado', () => {
    expect(isPublished(post('a', '2026-01-01', { draft: true }))).toBe(false);
    expect(isPublished(post('a', '2026-01-01'))).toBe(true);
  });

  it('ordena do mais recente para o mais antigo, com empate estável pelo id', () => {
    const sorted = sortByDateDesc([post('b', '2026-01-01'), post('c', '2026-03-01'), post('a', '2026-01-01')]);
    expect(sorted.map((p) => p.id)).toEqual(['c', 'a', 'b']);
  });

  it('não altera o array original', () => {
    const input = [post('a', '2026-01-01'), post('b', '2026-02-01')];
    sortByDateDesc(input);
    expect(input.map((p) => p.id)).toEqual(['a', 'b']);
  });

  it('caminhos de artigo e categoria com barra final', () => {
    expect(postPath('story-ou-stories')).toBe('/story-ou-stories/');
    expect(categoryPath('vocabulario')).toBe('/category/vocabulario/');
  });

  it('publishedSorted remove rascunhos e ordena', () => {
    const result = publishedSorted([
      post('velho', '2026-01-01'),
      post('rascunho', '2026-12-01', { draft: true }),
      post('novo', '2026-06-01'),
    ]);
    expect(result.map((p) => p.id)).toEqual(['novo', 'velho']);
  });
});

describe('pagination', () => {
  it('divide em páginas de 9 por padrão', () => {
    const pages = paginate(Array.from({ length: 19 }, (_, i) => i));
    expect(PAGE_SIZE).toBe(9);
    expect(pages.map((p) => p.items.length)).toEqual([9, 9, 1]);
    expect(pages.map((p) => [p.current, p.total])).toEqual([
      [1, 3],
      [2, 3],
      [3, 3],
    ]);
  });

  it('lista vazia gera uma página vazia', () => {
    expect(paginate([])).toEqual([{ items: [], current: 1, total: 1 }]);
  });

  it('exatamente uma página cheia não gera página extra', () => {
    expect(paginate(Array.from({ length: 9 }, (_, i) => i))).toHaveLength(1);
  });

  it('rejeita tamanho de página inválido', () => {
    expect(() => paginate([1], 0)).toThrow();
  });

  it('pageUrl: página 1 fica na base, as demais em /page/n/', () => {
    expect(pageUrl('/', 1)).toBe('/');
    expect(pageUrl('/', 2)).toBe('/page/2/');
    expect(pageUrl('/category/vocabulario/', 1)).toBe('/category/vocabulario/');
    expect(pageUrl('/category/vocabulario', 3)).toBe('/category/vocabulario/page/3/');
  });
});

describe('reading-time', () => {
  it('remove código, links e imagens', () => {
    const text = stripMarkdown('Veja [este link](/x/) e ![foto](a.png) `code`\n```js\nconst a = 1;\n```');
    expect(text).toContain('este link');
    expect(text).not.toContain('/x/');
    expect(text).not.toContain('foto');
    expect(text).not.toContain('const');
  });

  it('conta palavras com acento e ignora símbolos soltos', () => {
    expect(countWords('Você já usou "stories" hoje? - sim')).toBe(6);
  });

  it('mínimo de 1 minuto e arredonda para cima a 200 palavras por minuto', () => {
    expect(readingTime('curto')).toBe(1);
    expect(readingTime(Array.from({ length: 201 }, () => 'palavra').join(' '))).toBe(2);
    expect(readingTime(Array.from({ length: 400 }, () => 'palavra').join(' '))).toBe(2);
  });
});

describe('related-posts', () => {
  const current = post('atual', '2026-05-01', { category: 'vocabulario', tags: ['Cores', 'iniciante'] });

  it('prioriza categoria e tags em comum, sem o próprio artigo', () => {
    const result = relatedPosts(current, [
      current,
      post('outra-categoria', '2026-06-01', { category: 'carreira' }),
      post('mesma-categoria', '2026-01-01'),
      post('categoria-e-tag', '2026-01-01', { tags: ['cores'] }),
      post('so-tag', '2026-01-01', { category: 'gramatica', tags: ['iniciante'] }),
    ]);
    expect(result.map((p) => p.id)).toEqual(['categoria-e-tag', 'mesma-categoria', 'so-tag']);
  });

  it('completa com os mais recentes quando não há relação', () => {
    const result = relatedPosts(current, [
      post('antigo', '2026-01-01', { category: 'carreira' }),
      post('recente', '2026-04-01', { category: 'carreira' }),
    ]);
    expect(result.map((p) => p.id)).toEqual(['recente', 'antigo']);
  });

  it('respeita o limite', () => {
    const many = Array.from({ length: 10 }, (_, i) => post(`p${i}`, '2026-01-01'));
    expect(relatedPosts(current, many)).toHaveLength(3);
    expect(relatedPosts(current, many, 5)).toHaveLength(5);
  });
});

describe('toc', () => {
  it('agrupa h3 sob o h2 anterior e ignora outros níveis', () => {
    const toc = buildToc([
      { depth: 3, slug: 'solto', text: 'Solto' },
      { depth: 2, slug: 'a', text: 'A' },
      { depth: 3, slug: 'a1', text: 'A1' },
      { depth: 4, slug: 'a1x', text: 'A1x' },
      { depth: 2, slug: 'b', text: 'B' },
    ]);
    expect(toc).toEqual([
      { slug: 'a', text: 'A', children: [{ slug: 'a1', text: 'A1' }] },
      { slug: 'b', text: 'B', children: [] },
    ]);
  });

  it('sem h2 gera sumário vazio', () => {
    expect(buildToc([{ depth: 3, slug: 'x', text: 'X' }])).toEqual([]);
  });
});

describe('format', () => {
  it('formata data em pt-BR sem voltar um dia por causa do fuso', () => {
    expect(formatDate(new Date('2026-01-01T00:00:00Z'))).toBe('1 de janeiro de 2026');
  });

  it('isoDate para o atributo datetime', () => {
    expect(isoDate(new Date('2026-12-06T00:00:00Z'))).toBe('2026-12-06');
  });

  it('iniciais do nome', () => {
    expect(initials('Equipe Fluencypass')).toBe('EF');
    expect(initials('Ana')).toBe('A');
    expect(initials('  maria da silva ')).toBe('MS');
  });
});
