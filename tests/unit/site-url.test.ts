import { describe, expect, it, vi } from 'vitest';
import { parseSiteUrl } from '../../src/lib/site-url';

describe('parseSiteUrl', () => {
  it('devolve a origem de uma URL válida', () => {
    expect(parseSiteUrl('https://blog.exemplo.workers.dev')).toBe('https://blog.exemplo.workers.dev');
  });

  it('aceita barra final e espaços em volta', () => {
    expect(parseSiteUrl('  https://blog.exemplo.workers.dev/ ')).toBe('https://blog.exemplo.workers.dev');
  });

  it('remove ponto final do domínio e avisa', () => {
    const warn = vi.fn();
    expect(parseSiteUrl('https://blog.exemplo.workers.dev.', warn)).toBe('https://blog.exemplo.workers.dev');
    expect(parseSiteUrl('https://blog.exemplo.workers.dev./', warn)).toBe('https://blog.exemplo.workers.dev');
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn.mock.calls[0]?.[0]).toContain('termina com ponto');
  });

  it('não avisa quando a URL já está correta', () => {
    const warn = vi.fn();
    parseSiteUrl('https://blog.exemplo.workers.dev', warn);
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([
    ['http://blog.exemplo.workers.dev', 'https://'],
    ['https://blog.exemplo.workers.dev/blog/', 'caminho'],
    ['https://blog.exemplo.workers.dev/?a=1', '? nem #'],
    ['https://user:senha@blog.exemplo.workers.dev', 'usuário ou senha'],
    ['blog.exemplo.workers.dev', 'URL completa'],
  ])('rejeita %s', (raw, reason) => {
    expect(() => parseSiteUrl(raw)).toThrow(reason);
  });
});
