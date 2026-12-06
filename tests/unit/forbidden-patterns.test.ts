import { describe, expect, it } from 'vitest';
import { findViolations } from '../../scripts/lib/forbidden-patterns.mjs';

type Violation = { line: number; id: string; label: string; excerpt: string };
const ids = (text: string) => (findViolations(text) as Violation[]).map((v) => v.id);

describe('findViolations: bloqueia', () => {
  it.each([
    ['script', '<script>alert(1)</script>'],
    ['script', '< SCRIPT src="https://x.dev/a.js">'],
    ['iframe', '<iframe src="https://x.dev"></iframe>'],
    ['object', '<object data="x.swf"></object>'],
    ['embed', '<embed src="x.swf">'],
    ['form', '<form action="https://x.dev">'],
    ['style-tag', '<style>body{display:none}</style>'],
    ['event-handler', '<img src="x.png" onerror="alert(1)">'],
    ['event-handler', '<a href="#" ONCLICK = "x()">clique</a>'],
    ['style-attr', '<p style="color:red">texto</p>'],
    ['javascript-url', '[clique](javascript:alert(1))'],
    ['javascript-url', 'ctaUrl: "JavaScript :alert(1)"'],
    ['vbscript-url', '[x](vbscript:msgbox)'],
    ['data-html-url', '[x](data:text/html;base64,PHNjcmlwdD4=)'],
    ['numeric-entity', '[x](&#106;avascript:alert(1))'],
    ['numeric-entity', '[x](&#x6A;avascript:alert(1))'],
  ])('%s em %s', (id, text) => {
    expect(ids(text)).toContain(id);
  });

  it('pega atributo de evento em tag quebrada em várias linhas', () => {
    const text = 'Parágrafo.\n\n<a href="#"\n  onclick="roubar()">link</a>\n';
    const violations = findViolations(text) as Violation[];
    expect(violations.map((v) => v.id)).toContain('event-handler');
    expect(violations.find((v) => v.id === 'event-handler')?.line).toBe(3);
  });

  it('informa a linha correta', () => {
    const text = '---\ntitle: x\n---\n\nTexto normal.\n\n<script>x</script>\n';
    expect((findViolations(text) as Violation[])[0]?.line).toBe(7);
  });
});

describe('findViolations: não gera falso positivo em conteúdo legítimo', () => {
  it.each([
    'A palavra "description" aparece em inglês no texto.',
    'Use "on time" e "on the weekend" corretamente.',
    'O estilo (style) do texto é informal.',
    'Escreva um script para a sua apresentação em inglês.',
    'Formulário em inglês é "form": preencha o form com atenção.',
    'Veja [este artigo](/story-ou-stories/) e [outro](https://www.fluencypass.com/).',
    'Ele disse: "I object!" durante a reunião.',
    'Preço & condições: AT&T é uma empresa.',
    '**Negrito**, _itálico_ e `código inline` são permitidos.',
    'pubDate: 2026-01-10',
  ])('%s', (text) => {
    expect(ids(text)).toEqual([]);
  });
});
