// Datas do frontmatter viram meia-noite UTC; formatar em UTC evita mostrar o dia anterior no Brasil.
const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}

/** Valor para o atributo `datetime` de <time>. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}
