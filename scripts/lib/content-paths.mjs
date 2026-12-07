// Regra (b): branches de conteúdo só podem alterar as pastas de conteúdo.
export const CONTENT_BRANCH_PREFIXES = ['artigo/', 'campanha/'];
export const CONTENT_DIRS = ['src/content/', 'src/assets/blog/', 'src/assets/campaigns/'];

/** @param {string | undefined} branch */
export function isContentBranch(branch) {
  return Boolean(branch) && CONTENT_BRANCH_PREFIXES.some((prefix) => branch.startsWith(prefix));
}

/**
 * Arquivos alterados que ficam fora das pastas de conteúdo.
 * @param {string[]} files caminhos relativos à raiz do repositório
 */
export function filesOutsideContent(files) {
  return files
    .map((file) => file.trim().replace(/^\.\//, ''))
    .filter(Boolean)
    .filter((file) => !CONTENT_DIRS.some((dir) => file.startsWith(dir)));
}
