import { describe, expect, it } from 'vitest';
import { parseSiteUrl } from '../../src/lib/site-url';

describe('parseSiteUrl', () => {
  it('devolve a origem de uma URL válida', () => {
    expect(parseSiteUrl('https://blog.exemplo.workers.dev')).toBe('https://blog.exemplo.workers.dev');
  });

  it('aceita barra final e espaços em volta', () => {
    expect(parseSiteUrl('  https://blog.exemplo.workers.dev/ ')).toBe('https://blog.exemplo.workers.dev');
  });

  it.each([
    ['https://blog.exemplo.workers.dev.', 'termina com ponto'],
    ['http://blog.exemplo.workers.dev', 'https://'],
    ['https://blog.exemplo.workers.dev/blog/', 'caminho'],
    ['https://blog.exemplo.workers.dev/?a=1', '? nem #'],
    ['https://user:senha@blog.exemplo.workers.dev', 'usuário ou senha'],
    ['blog.exemplo.workers.dev', 'URL completa'],
  ])('rejeita %s', (raw, reason) => {
    expect(() => parseSiteUrl(raw)).toThrow(reason);
  });
});
