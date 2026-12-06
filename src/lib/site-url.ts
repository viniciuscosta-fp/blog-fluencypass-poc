/**
 * Valida a URL pública do site (variável SITE_URL) e devolve só a origem.
 * Falha com mensagem clara em vez de gerar canonical errado em todas as páginas.
 */
export function parseSiteUrl(raw: string): string {
  const value = raw.trim();
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`SITE_URL inválida: "${raw}". Use a URL completa, ex.: https://blog-fluencypass-poc.exemplo.workers.dev`);
  }
  const problems: string[] = [];
  if (url.protocol !== 'https:') problems.push('precisa começar com https://');
  if (url.hostname.endsWith('.')) problems.push('o domínio termina com ponto');
  if (url.pathname !== '/') problems.push('não pode ter caminho depois do domínio');
  if (url.search || url.hash) problems.push('não pode ter ? nem #');
  if (url.username || url.password) problems.push('não pode ter usuário ou senha');
  if (problems.length > 0) {
    throw new Error(`SITE_URL inválida: "${raw}" (${problems.join('; ')}).`);
  }
  return url.origin;
}
