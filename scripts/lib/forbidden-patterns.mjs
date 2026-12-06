// Padrões proibidos em conteúdo (.md e .yaml). Ver CLAUDE.md, regra de segurança 2.
// A busca roda sobre o texto inteiro, porque uma tag HTML pode ocupar várias linhas.
export const FORBIDDEN_PATTERNS = [
  { id: 'script', label: 'tag <script>', regex: /<\s*script\b/gi },
  { id: 'iframe', label: 'tag <iframe>', regex: /<\s*iframe\b/gi },
  { id: 'object', label: 'tag <object>', regex: /<\s*object\b/gi },
  { id: 'embed', label: 'tag <embed>', regex: /<\s*embed\b/gi },
  { id: 'form', label: 'tag <form>', regex: /<\s*form\b/gi },
  { id: 'style-tag', label: 'tag <style>', regex: /<\s*style\b/gi },
  { id: 'event-handler', label: 'atributo on*= (manipulador de evento)', regex: /<[a-z][^>]*?\son[a-z]+\s*=/gi },
  { id: 'style-attr', label: 'atributo style=', regex: /<[a-z][^>]*?\sstyle\s*=/gi },
  { id: 'javascript-url', label: 'link javascript:', regex: /javascript\s*:/gi },
  { id: 'vbscript-url', label: 'link vbscript:', regex: /vbscript\s*:/gi },
  { id: 'data-html-url', label: 'link data:text/html', regex: /data\s*:\s*text\/html/gi },
  // O Markdown decodifica entidades em links: &#106;avascript: vira javascript:.
  { id: 'numeric-entity', label: 'entidade numérica HTML (pode esconder código)', regex: /&#x?[0-9a-f]+;?/gi },
];

/**
 * Retorna as violações encontradas num texto, com a linha (base 1) onde cada uma começa.
 * @param {string} text
 * @returns {{ line: number, id: string, label: string, excerpt: string }[]}
 */
export function findViolations(text) {
  const lineStarts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') lineStarts.push(i + 1);
  }
  const lineAt = (index) => {
    let low = 0;
    let high = lineStarts.length - 1;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (lineStarts[mid] <= index) low = mid;
      else high = mid - 1;
    }
    return low + 1;
  };

  const violations = [];
  for (const pattern of FORBIDDEN_PATTERNS) {
    for (const match of text.matchAll(pattern.regex)) {
      violations.push({
        line: lineAt(match.index),
        id: pattern.id,
        label: pattern.label,
        excerpt: match[0].replace(/\s+/g, ' ').slice(0, 120),
      });
    }
  }
  return violations.sort((a, b) => a.line - b.line);
}
