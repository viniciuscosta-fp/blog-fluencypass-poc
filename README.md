# Blog Fluencypass em Astro (POC)

**Prova de conceito interna. Este não é o blog oficial da Fluencypass.**

Reconstrução do blog em site estático, com o conteúdo versionado no GitHub e publicação por pull request. Sem servidor de aplicação, banco ou painel de login.

- Site do POC: https://blog-fluencypass-poc.vinicius-costa-0bc.workers.dev/ (com `noindex`, não aparece em buscadores)
- Proposta para a liderança: [`docs/PROPOSTA.md`](docs/PROPOSTA.md)
- Como publicar artigos e trocar campanhas: [`docs/OPERACAO.md`](docs/OPERACAO.md)

## Como funciona

1. O texto chega por arquivo em `entrada/` ou pelo formulário de issue "Novo artigo".
2. No Claude Code, `/novo-artigo` formata o texto (sem reescrever), valida e abre um pull request.
3. O CI roda testes, checagens de SEO e de segurança. A Cloudflare publica um preview do PR.
4. Quem opera confere o preview e faz o merge.
5. O site é reconstruído e atualizado em cerca de 1 minuto.

O que protege o site:
- **Não há código no servidor.** A Cloudflare só entrega arquivos prontos.
- **Branch principal protegida:** só entra com PR e com o check `verify` verde; ninguém pode pular a regra.
- **Conteúdo só em Markdown e YAML.** O CI barra HTML ativo (`<script>`, `<iframe>`, `on*=` e similares).
- **PRs de artigo ou campanha** só podem alterar as pastas de conteúdo.
- **CSP sem `unsafe-inline`**, cabeçalhos de segurança e nenhum script de terceiros.
- **Poucas dependências**, com lockfile, scripts de instalação bloqueados e Dependabot mensal com espera de 7 dias.

## Para quem desenvolve

Requisitos: Node 22.23.4 ou superior (ver `.nvmrc`) e npm 10.

```sh
npm ci
npx playwright install chromium   # só para os testes E2E
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build estático em `dist/` |
| `npm run build:fixtures` | Build com os artigos fictícios de `tests/fixtures/` em `dist-fixtures/` (usado pelo E2E; nunca vai para produção) |
| `npm run preview` | Serve `dist/` com `wrangler dev` (respeita `_redirects`, `_headers` e a página 404) |
| `npm run check` | Tipos e schema do conteúdo (`astro check`) |
| `npm run test` | Testes unitários (Vitest) |
| `npm run test:e2e` | Testes E2E (Playwright) do site real e dos templates com fixtures |
| `npm run guard:content` | Regras de conteúdo e de pastas por branch |
| `npm run verify` | check, test, build, guard:content e test:e2e, nessa ordem (o mesmo que o CI roda) |

| Variável de build | Padrão | Uso |
|---|---|---|
| `SITE_URL` | `https://blog-fluencypass-poc.example.workers.dev` | Base do canonical, do sitemap e das URLs absolutas |
| `SITE_ENV` | `development` | Só `production` libera indexação; qualquer outro valor gera `noindex`, `X-Robots-Tag` e `robots.txt` bloqueando tudo |

Nenhuma variável é secreta e o build não precisa de segredo.

### Estrutura

```
src/content/        artigos (.md), autores, categorias e campanhas (.yaml)
src/assets/         imagens dos artigos e das campanhas
src/components/     átomos, moléculas, organismos e SEO (Atomic Design)
src/layouts/        templates de página
src/pages/          rotas, RSS e robots.txt
src/lib/            funções puras, todas com teste
public/             _redirects e _headers da Cloudflare
scripts/            guard:content
tests/              unitários, E2E e fixtures
.github/            CI, Dependabot, formulário de issue e template de PR
```

## Documentação

- [`docs/PROPOSTA.md`](docs/PROPOSTA.md): problema, proposta, evidências, riscos e caminho para produção
- [`docs/OPERACAO.md`](docs/OPERACAO.md): publicar artigos, trocar campanhas, atualizar dependências
- [`docs/DEPLOY.md`](docs/DEPLOY.md): Workers Builds, previews, cabeçalhos e rollback
- [`docs/ROTEIRO-VIDEO.md`](docs/ROTEIRO-VIDEO.md): roteiro do vídeo de demonstração
- [`docs/PROJETO.md`](docs/PROJETO.md): escopo, fases e critérios de aceite
- [`docs/PROGRESSO.md`](docs/PROGRESSO.md): o que foi feito em cada fase e por quê
- [`CLAUDE.md`](CLAUDE.md): regras do projeto para a IA (segurança, SEO, visual, conteúdo)
