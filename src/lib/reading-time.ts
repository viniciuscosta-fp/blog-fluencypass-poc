const WORDS_PER_MINUTE = 200;

/** Remove a marcação do Markdown que não é lida (código, links, imagens, símbolos). */
export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_~|-]/g, ' ');
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

/** Minutos de leitura, arredondados para cima, nunca menos que 1. */
export function readingTime(markdown: string): number {
  return Math.max(1, Math.ceil(countWords(stripMarkdown(markdown)) / WORDS_PER_MINUTE));
}
