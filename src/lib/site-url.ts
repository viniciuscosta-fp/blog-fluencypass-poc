/**
 * Valida a URL pública do site (variável SITE_URL) e devolve só a origem.
 * Falha com mensagem clara em vez de gerar canonical errado em todas as páginas.
 *
 * Ponto final no domínio (`exemplo.dev.`) aponta para o mesmo host: é normalizado
 * em vez de falhar, e `onWarning` avisa para corrigir a variável na origem.
 */
export function parseSiteUrl(raw: string, onWarning: (message: string) => void = () => {}): string {
  const value = raw.trim();
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`SITE_URL inválida: "${raw}". Use a URL completa, ex.: https://blog-fluencypass-poc.exemplo.workers.dev`);
  }
  const problems: string[] = [];
  if (url.protocol !== 'https:') problems.push('precisa começar com https://');
  if (url.pathname !== '/') problems.push('não pode ter caminho depois do domínio');
  if (url.search || url.hash) problems.push('não pode ter ? nem #');
  if (url.username || url.password) problems.push('não pode ter usuário ou senha');
  if (problems.length > 0) {
    throw new Error(`SITE_URL inválida: "${raw}" (${problems.join('; ')}).`);
  }
  if (url.hostname.endsWith('.')) {
    url.hostname = url.hostname.replace(/\.+$/, '');
    onWarning(`SITE_URL termina com ponto ("${raw}"); usando ${url.origin}. Corrija a variável no Workers Builds.`);
  }
  return url.origin;
}
