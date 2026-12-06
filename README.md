# Blog Fluencypass em Astro (POC)

**Prova de conceito interna. Este não é o blog oficial da Fluencypass.**

Reconstrução do blog em Astro estático, com conteúdo em Markdown versionado no GitHub e publicação por pull request. O objetivo é mostrar que essa arquitetura atende produção: sem servidor, banco ou painel de login, rápida, completa em SEO técnico e operável por uma pessoa de marketing.

Todo build do POC sai com `noindex`. Nenhuma página é indexada por buscadores.

## Requisitos

- Node 22.23.4 ou superior (ver `.nvmrc`)
- npm 10 ou superior

## Primeiros passos

```sh
npm ci
npx playwright install chromium   # só para rodar os testes E2E
npm run dev
```

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build estático em `dist/` |
| `npm run build:fixtures` | Build com os artigos fictícios de `tests/fixtures/blog/` em `dist-fixtures/` (usado pelo E2E; nunca vai para produção) |
| `npm run preview` | Serve `dist/` com `wrangler dev` (respeita `_redirects`, `_headers` e a página 404) |
| `npm run check` | Tipos e schema do conteúdo (`astro check`) |
| `npm run test` | Testes unitários (Vitest) |
| `npm run test:e2e` | Testes E2E (Playwright): site real em `dist/` (exige `npm run build` antes) e templates com fixtures, que ele mesmo gera |
| `npm run guard:content` | Bloqueia HTML ativo e arquivos proibidos nas pastas de conteúdo |
| `npm run verify` | Tudo acima, na ordem: check, test, build, guard:content, test:e2e |

## Variáveis de ambiente

Nenhuma é secreta e o build não precisa de segredo.

| Variável | Padrão | Uso |
|---|---|---|
| `SITE_URL` | `https://blog-fluencypass-poc.example.workers.dev` | Base do canonical, do sitemap e das URLs absolutas |
| `SITE_ENV` | `development` | Só `production` libera indexação. Qualquer outro valor gera `noindex` |

## Documentação

- `CLAUDE.md`: regras do projeto (segurança, SEO, visual, conteúdo)
- `docs/PROJETO.md`: escopo, fases e critérios de aceite
- `docs/PROGRESSO.md`: andamento e decisões
- `docs/OPERACAO.md`: como publicar artigos e trocar a faixa de campanha
- `docs/DEPLOY.md`: publicação, previews e rollback
- `docs/marca/`: tokens da Pulse
