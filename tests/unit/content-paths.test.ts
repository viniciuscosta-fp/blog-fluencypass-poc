import { describe, expect, it } from 'vitest';
import { filesOutsideContent, isContentBranch } from '../../scripts/lib/content-paths.mjs';

describe('isContentBranch', () => {
  it.each(['artigo/story-ou-stories', 'campanha/black-friday', 'artigo/links-internos'])('%s é branch de conteúdo', (b) => {
    expect(isContentBranch(b)).toBe(true);
  });

  it.each(['fase/7-ci', 'main', 'dependabot/npm_and_yarn/astro-7.5.0', 'artigos/x', 'teste/artigo/x', '', undefined])(
    '%s não é branch de conteúdo',
    (b) => {
      expect(isContentBranch(b)).toBe(false);
    },
  );
});

describe('filesOutsideContent', () => {
  it('aceita só as pastas de conteúdo', () => {
    expect(
      filesOutsideContent([
        'src/content/blog/story-ou-stories.md',
        'src/content/campaigns/black-friday.yaml',
        'src/assets/blog/story-ou-stories/capa.webp',
        'src/assets/campaigns/banner.webp',
      ]),
    ).toEqual([]);
  });

  it('aponta arquivos fora das pastas de conteúdo', () => {
    expect(
      filesOutsideContent([
        'src/content/blog/a.md',
        'astro.config.mjs',
        '.github/workflows/ci.yml',
        'src/components/molecules/CtaBand.astro',
        'src/assets/fonts/x.woff2',
      ]),
    ).toEqual(['astro.config.mjs', '.github/workflows/ci.yml', 'src/components/molecules/CtaBand.astro', 'src/assets/fonts/x.woff2']);
  });

  it('não aceita pasta com prefixo parecido', () => {
    expect(filesOutsideContent(['src/content-extra/a.md', 'src/contents/a.md'])).toEqual([
      'src/content-extra/a.md',
      'src/contents/a.md',
    ]);
  });

  it('ignora linhas vazias e normaliza ./', () => {
    expect(filesOutsideContent(['', '  ', './src/content/blog/a.md'])).toEqual([]);
  });
});
