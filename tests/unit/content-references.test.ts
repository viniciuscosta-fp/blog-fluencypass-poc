import { describe, expect, it } from 'vitest';
import { findBrokenReferences } from '../../src/lib/content-references';

const available = {
  authors: new Set(['equipe-fluencypass']),
  categories: new Set(['vocabulario', 'gramatica']),
};

describe('findBrokenReferences', () => {
  it('aceita referências existentes', () => {
    expect(
      findBrokenReferences(
        [
          {
            collection: 'blog',
            id: 'story-ou-stories',
            refs: [
              { field: 'author', collection: 'authors', id: 'equipe-fluencypass' },
              { field: 'category', collection: 'categories', id: 'vocabulario' },
            ],
          },
        ],
        available,
      ),
    ).toEqual([]);
  });

  it('aponta autor e categoria inexistentes com mensagem clara', () => {
    const problems = findBrokenReferences(
      [
        {
          collection: 'blog',
          id: 'artigo-x',
          refs: [
            { field: 'author', collection: 'authors', id: 'fulano' },
            { field: 'category', collection: 'categories', id: 'inexistente' },
          ],
        },
      ],
      available,
    );
    expect(problems).toEqual([
      'blog/artigo-x: o campo "author" aponta para "fulano", que não existe em src/content/authors/',
      'blog/artigo-x: o campo "category" aponta para "inexistente", que não existe em src/content/categories/',
    ]);
  });

  it('verifica cada item de listas de referência (campanhas)', () => {
    const problems = findBrokenReferences(
      [
        {
          collection: 'campaigns',
          id: 'black-friday',
          refs: [
            { field: 'categories', collection: 'categories', id: 'gramatica' },
            { field: 'categories', collection: 'categories', id: 'carreira' },
          ],
        },
      ],
      available,
    );
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('"carreira"');
  });

  it('trata collection desconhecida como inexistente', () => {
    expect(
      findBrokenReferences(
        [{ collection: 'blog', id: 'a', refs: [{ field: 'x', collection: 'outra', id: 'b' }] }],
        available,
      ),
    ).toHaveLength(1);
  });

  it('campanha sem categorias não gera problema', () => {
    expect(findBrokenReferences([{ collection: 'campaigns', id: 'geral', refs: [] }], available)).toEqual([]);
  });
});
