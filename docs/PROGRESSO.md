# Progresso

Atualizado ao fim de cada fase. Mais recente no topo.

## Status

| Fase | Status | PR |
|---|---|---|
| 0. Preparação | pendente | |
| 1. Fundação | concluída | #1 |
| 2. Deploy e acesso | concluída | #2 |
| 3. Layout provisório | concluída | #3 |
| 4. Publicação e campanhas | concluída | #4 (aceite do /novo-artigo: #5 e #7) |
| 5. Conteúdo | concluída | #5, #7 a #12 |
| 6. SEO técnico | concluída | #13 |
| 7. CI, ruleset e Dependabot | concluída | #14, #18 |
| 8. Entrega | concluída (vídeo não produzido, por decisão do responsável) | #19, #20 |

## Decisões tomadas antes do início

- Repositório público e Cloudflare em contas pessoais; transferência para a empresa é condição para produção
- Operação por uma única pessoa; CI no lugar de segundo revisor; sem aprovação de tecnologia
- Sem API de IA no POC; publicação pelo Claude Code a partir de arquivo ou issue
- Design provisório com tokens da Pulse copiados, sem o pacote React
- Campanhas como conteúdo (collection `campaigns`)
- Dependabot mensal com cooldown de 7 dias
- Sem SpecKit no POC

## Registro

### Fase 8: Entrega (2026-12-07)

**Feito:**
- `docs/PROPOSTA.md`: os 10 itens da seção 13 do PROJETO.md, com diagrama do fluxo (Mermaid) e a tabela de evidências com links para PRs, issue, sitemap, RSS e o teste de 301.
- README final: o que é, links, como funciona, o que protege o site, comandos, estrutura e índice dos docs.
- `docs/ROTEIRO-VIDEO.md`: preparação, 8 cenas com tempo, tela e fala, e plano B com os PRs #7 e #16.

**Decisões:**
- **Lighthouse medido pelo responsável** no Chrome (mobile) e no PageSpeed Insights, no artigo em produção: Performance 100, Acessibilidade 100, Boas práticas 100, SEO 66. O SEO 66 vem só do `noindex` proposital do POC; no build em modo produção o SEO é 100 (medido pelo MCP do DevTools, que não gera a categoria Performance).
- **A proposta não cita limites numéricos dos planos gratuitos** que não foram conferidos. Fica só a afirmação de custo zero no volume atual.
- **Causa da invasão descrita como hipótese**, ainda em confirmação, como no PROJETO.md.

**Fora da entrega:** o vídeo de demonstração não foi produzido, por decisão do responsável. O roteiro continua em `docs/ROTEIRO-VIDEO.md`.

**Pendências para produção** (resumo de todas as fases):
- Transferir repositório e Cloudflare para contas da empresa, com 2FA e segundo administrador de emergência
- Subdomínio oficial e `SITE_ENV=production`
- Lista real de redirects a partir do Search Console
- Logo, favicon e `og:image` padrão do site
- CSP também em cabeçalho HTTP
- Cloudflare Access nos previews
- Rebuild diário para campanhas com data
- Categoria Expressões sem artigo
- Analytics e captura de leads, com a CSP ajustada

### Fase 7: CI, ruleset e Dependabot (2026-12-07)

**Feito:**
- **CI** (`.github/workflows/ci.yml`, PR #14): job `verify` em todo PR para `main`.
  - `npm ci`, Playwright e `npm run verify` (check, test, build, `guard:content`, E2E)
  - lychee offline sobre `dist/`: 430 links, 0 quebrados
  - relatório do Playwright como artefato quando falha
  - permissões `contents: read`, actions fixadas por SHA, `persist-credentials: false`, sem `pull_request_target`
  - leva cerca de 1min15s
- **Regra (b) do `guard:content`:** branches `artigo/*` e `campanha/*` só podem alterar `src/content/`, `src/assets/blog/` e `src/assets/campaigns/` (`scripts/lib/content-paths.mjs`, com testes).
- **Dependabot:** npm e github-actions, mensal, agrupado, `cooldown` de 7 dias. A primeira execução já abriu o PR #15.
- **Template de PR** com checklist de revisão. `docs/OPERACAO.md` explica o `verify` vermelho e o PR mensal do Dependabot.
- **Ruleset "main protegida"** (via `gh api`):
  - PR obrigatório, 0 aprovações
  - check `verify` obrigatório, sem modo estrito
  - sem force push
  - sem apagar a `main`
  - `bypass_actors` vazio: a API confirma `current_user_can_bypass: never`
- **Actions:** workflows de fork exigem aprovação para todos os contribuidores externos (`all_external_contributors`). O token padrão já estava só com leitura e sem poder aprovar PR.

**Testes de aceite:**
- **PR #16** (`<script>` em artigo): `verify` vermelho no `guard:content` (`story-ou-stories.md:71: tag <script>`), merge `BLOCKED`. Fechado sem merge.
- **PR #17** (`artigo/teste-pastas` alterando `astro.config.mjs`): `verify` vermelho na regra de pastas, merge `BLOCKED`. Fechado sem merge.
- **Push direto na `main`** (feito pelo responsável, com um commit vazio a partir de `origin/main`): recusado com `GH013: Repository rule violations found`, citando PR obrigatório e o check `verify`. A `main` continuou no mesmo commit.
- **Caso real:** o PR #15 do Dependabot propôs TypeScript 7.0.2, incompatível com `@astrojs/check` (`ERESOLVE`). O CI barrou e o merge ficou bloqueado. O `dependabot.yml` passou a ignorar atualizações major do TypeScript até haver suporte.

**Decisões:**
- **Modo estrito desligado no check obrigatório.** Exigir branch atualizada com a `main` obrigaria a rodar o CI de novo a cada merge quando houver vários PRs de artigo abertos. PRs de conteúdo raramente conflitam.
- **O check da Cloudflare não é obrigatório.** Instabilidade da Cloudflare não trava o merge. Build quebrado na `main` não derruba o site, porque a versão anterior continua no ar.
- **Check exigido sem `integration_id`:** qualquer fonte pode reportar `verify`, mas só quem tem escrita no repositório consegue publicar um status. Evita travar a `main` por um ID errado.
- **Nome da branch nunca interpolado em script no CI.** O `guard:content` lê `GITHUB_HEAD_REF` do ambiente, e o `git` roda sem shell.

**Pendências:**
- Fechar o PR #15 do Dependabot (TypeScript 7) depois do merge deste PR.

### Fase 6: SEO técnico (2026-12-06)

**Feito:**
- **Sitemap** com `@astrojs/sitemap` 3.7.6 (`/sitemap-index.xml`): artigos com `lastmod` (de `updatedDate` ou `pubDate`), categorias com artigos e paginação. Ficam fora rascunhos, artigos com `noindex`, categorias vazias e a 404.
- **RSS** com `@astrojs/rss` 4.0.19 (`/rss.xml`): artigos publicados e indexáveis, com categoria e `pt-BR`. Link `rel="alternate"` em todas as páginas.
- **`robots.txt`:** em `production` anuncia o sitemap; fora dele continua `Disallow: /`.
- **`public/_redirects`:** `/feed` e `/feed/` para `/rss.xml` (endereço do feed do WordPress) e dois exemplos de categoria renomeada, marcados como exemplo no arquivo.
- **`public/_headers`:**
  - em todas as URLs: `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, HSTS e COOP
  - em `/_astro/*`: cache `immutable`
- **`X-Robots-Tag: noindex`** acrescentado ao `_headers` no build quando `SITE_ENV` não é `production`. A produção no workers.dev passa a mandar o cabeçalho também.
- **CSP pela API nativa** (`security.csp`):
  - `default-src 'self'`, `img-src 'self' data:`, `font-src 'self'`, `connect-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'none'`, `frame-src 'none'`, `upgrade-insecure-requests`
  - `script-src` e `style-src` com hashes gerados pelo Astro
  - **sem `unsafe-inline` e sem `unsafe-eval`**
- **`SeoHead`:** `article:published_time`, `article:modified_time` e `article:section` nos artigos; `og:image` 1200x630 nas categorias.
- **E2E:**
  - SEO em **todo** artigo, com a lista vinda do RSS: `h1`, title, description, canonical, `og:image` respondendo 200 e JSON-LD válido
  - sitemap
  - cabeçalhos
  - nenhuma violação de CSP no console
  - os quatro 301
  - exclusões do sitemap e do RSS com fixtures (rascunho e `noindex`)

**Decisões:**
- **Página com `noindex` próprio e noindex do ambiente.** O `SeoHead` marca com `data-page-noindex` o noindex que vem da página. O sitemap lê o HTML gerado e exclui só as páginas marcadas. Sem isso, como todas as páginas do POC têm noindex de ambiente, o sitemap ficaria vazio, ou passaria a listar páginas que não deviam entrar quando o site virar `production`.
- **`_headers` fixo mais a regra por ambiente.** O arquivo em `public/` é a fonte da verdade; só o `X-Robots-Tag`, que depende de `SITE_ENV`, é acrescentado no build (`src/lib/headers.ts`, com teste).
- **Realce de código desligado** (`markdown.syntaxHighlight: false`). O Shiki usa estilos inline, que a CSP bloquearia. Os artigos não têm código.
- **Versões com cooldown:** 3.7.6 e 4.0.19 em vez das de 01/12. `npm audit` sem vulnerabilidades.

**Medição** (MCP do Chrome DevTools, build local com `SITE_ENV=production`, artigo story-ou-stories):
- Lighthouse mobile: Acessibilidade 100, Boas práticas 100, SEO 100. A CSP não derrubou nenhuma nota.
- Nenhuma violação de CSP no console. Fontes e imagem carregadas.
- O Lighthouse aponta, como informativo: (1) a CSP está em `<meta>` (limite do site estático) e pode ser repetida num cabeçalho em produção; (2) o HSTS não tem `includeSubDomains`/`preload`, e o `workers.dev` já está na lista de preload.

**Pendências:**
- Lista real de redirects a partir do Search Console (produção).
- CSP também como cabeçalho HTTP em produção: exige gerar os hashes no `_headers` no build.
- Favicon (em aberto): hoje o navegador recebe 404 em `/favicon.ico`.

### Fase 5: Conteúdo (2026-12-06)

**Feito:** 5 artigos publicados pelo `/novo-artigo`, cada um no seu PR, com preview conferido antes do merge.

| Artigo | URL | Categoria | Origem | PR |
|---|---|---|---|---|
| Story ou stories? Qual o certo e quando usar cada um | `/story-ou-stories/` (slug antigo) | Vocabulário | arquivo | #5 |
| Significado de good morning e outras formas de cumprimentar em inglês | `/significado-de-good-morning/` (slug antigo) | Vocabulário | issue #6 | #7 |
| Como se fala branco em inglês? Conheça todas as cores | `/como-se-fala-branco-em-ingles-conheca-todas-as-cores/` (slug antigo) | Vocabulário | arquivo | #8 |
| Phrasal verbs mais usados em inglês, com exemplos | `/phrasal-verbs-mais-usados/` | Gramática | arquivo | #9 |
| Inglês para entrevista de emprego: perguntas comuns e como responder | `/ingles-para-entrevista-de-emprego/` | Inglês para a carreira | arquivo | #10 |

Links internos no corpo: cores e story-ou-stories (nos dois sentidos) e good morning para phrasal verbs (#8 e #11). Todos os artigos também se ligam pelo "Leia também".

**Decisões e observações:**
- **Texto dos autores preservado.** O comando só estruturou (intertítulos, listas, citações); cada PR foi conferido por diff com a entrada. Nenhum texto tinha preço, oferta, promessa da empresa ou instrução embutida.
- **Slug do good morning.** A issue veio sem slug nas observações. O comando usou o título da issue, que gerou exatamente o slug antigo, e registrou o fato em "Alertas".
- **Categoria Expressões continua vazia.** O good morning ficou em Vocabulário, como indicado na issue. A página da categoria segue com estado vazio e `noindex`.
- **Preview com slug longo.** Com o nome da branch longo demais para subdomínio (limite de 63 caracteres), a Cloudflare só gera a URL fixa do build (`<id>-blog-fluencypass-poc...`). O link certo é o do comentário da Cloudflare no PR (registrado em `docs/OPERACAO.md`).
- **Títulos de 68 e 69 caracteres** (entrevista e good morning) ficaram dentro do limite de 70. Os PRs sugeriram versões até 60 para busca.

**Pendências:**
- Merge do PR #11 (links internos).
- Categoria Expressões sem artigo.
- Nota numérica de Performance do Lighthouse com artigo real (Fase 6 ou 8).

### Fase 4: Publicação e campanhas (2026-12-06)

**Feito:**
- `src/lib/campaigns.ts` (`activeCampaign`, `isInPeriod`, `matchesCategory`) com 12 testes: período (início, último dia inteiro, antes e depois), categoria, prioridade e desempates.
- `ArticleLayout` mostra o `CtaBand` com a campanha ativa para a categoria do artigo. Trocar a campanha é só YAML: provado mudando a prioridade de uma fixture, sem tocar em componente.
- Campanhas de exemplo em `src/content/campaigns/`: `exemplo-ativa` (01/12/2026 a 31/03/2027) e `exemplo-expirada` (novembro de 2026, com prioridade maior de propósito).
- Fixtures de campanha com datas fixas (`tests/fixtures/campaigns/`), carregadas com `BLOG_FIXTURES=1`, e E2E: campanha da categoria, campanha geral, nenhuma expirada ou futura, nada nas listagens.
- Issue Form `.github/ISSUE_TEMPLATE/novo-artigo.yml` (título, texto, categoria, observações), com aviso de que o repositório é público.
- `/novo-artigo` ajustado:
  - lê o corpo do formulário
  - segue o schema final
  - caminhos exatos de imagem
  - não baixa imagem anexada em issue
  - exige working tree limpo
  - `pubDate` no fuso de São Paulo
  - roda também `npm run test`
- `docs/OPERACAO.md`: publicar por arquivo e por issue, conferir preview e trocar campanha.

**Decisões:**
- **Fim do período inclusivo.** `endDate` vale o dia inteiro: as datas do YAML são meia-noite UTC, e sem isso a campanha sumiria no começo do último dia.
- **Desempate** por prioridade, depois pelo início mais recente, depois pelo id, para a escolha não variar entre builds.
- **Imagens anexadas em issue não são importadas.** São conteúdo remoto não confiável; o artigo usa a imagem padrão da categoria e o PR registra em "Alertas".
- **Texto da campanha de exemplo** provisório, aprovado pelo responsável.

**Pendências:**
- **Aceite do `/novo-artigo` depois do merge desta fase:**
  - `/novo-artigo entrada/story-ou-stories.md`
  - uma issue pelo formulário com o texto do good morning
  - os dois PRs já contam como Fase 5
- **Campanha avaliada no build:** muda no site só no próximo build (ver `docs/OPERACAO.md`). Em produção, cron diário.

### Fase 3: Layout provisório (2026-12-06)

**Feito:**
- Templates de artigo, home (destaque + grade), categoria, paginação (`/page/n/` e `/category/{slug}/page/n/`) e 404, com header, footer e menu mobile em `<details>`.
- Componentes em Atomic Design:
  - átomos: Button, Tag, Avatar, Icon
  - moléculas: PostCard, AuthorByline, Breadcrumb, CtaBand (só visual), Pagination
  - organismos: Header, Footer, PostGrid, TableOfContents, RelatedPosts, AuthorBox, Faq
  - templates: BaseLayout, ArticleLayout, ListingLayout
- Funções puras com teste em `src/lib/`: `posts`, `pagination`, `reading-time`, `related-posts`, `toc`, `format`. A camada `queries.ts` lê as collections.
- Artigo com breadcrumb, `h1`, byline, imagem principal (`priority`), sumário, `prose.css`, tags, FAQ, autor e 3 relacionados. JSON-LD `BlogPosting` + `BreadcrumbList` e `og:image` 1200x630 gerado por `getImage()`.
- Categoria com JSON-LD `BreadcrumbList`. Categoria sem artigo mostra estado vazio e sai com `noindex`.
- E2E separado em dois projetos: `site` (build real) e `template` (build com fixtures). Os dois rodam em 1440px e 390px.

**Decisões:**
- **Fixtures só de teste.** 12 artigos fictícios em `tests/fixtures/blog/` (11 publicados e 1 rascunho) entram só com `BLOG_FIXTURES=1`, com `cacheDir` separado. Um E2E garante que nenhum título de fixture aparece no build real.
- **CSS embutido no HTML** (`build.inlineStylesheets: 'always'`). O CSS total tem cerca de 4 KB com gzip; embutir removeu duas requisições que bloqueavam a renderização. As tags `<style>` entram nos hashes da CSP na Fase 6.
- **Sem atributo `style` inline em componente** (o Avatar usa tamanhos por classe), para a CSP não precisar de `unsafe-inline`.
- **Variáveis por branch no Workers Builds.** Os builds deste PR falharam com a `SITE_URL` antiga (com ponto) mesmo depois da correção em produção e na base de previews: cada branch guarda uma cópia própria das variáveis. Corrigido no dashboard; a validação estrita da `SITE_URL` foi mantida. Registrado em `docs/DEPLOY.md`.
- **Nome do blog em texto no header**, enquanto o logo segue em aberto.
- **Cards sem sombra e sem rótulos em caixa alta.** O único destaque visual é a faixa `brand-50` no topo do artigo.

**Medição (MCP do Chrome DevTools, build de fixtures com `SITE_ENV=production`, só local):**
- Lighthouse no artigo e na home, mobile e desktop: Acessibilidade 100, Boas práticas 100, SEO 100.
- A auditoria do MCP não inclui a categoria Performance, que medi por trace. Mobile com CPU 4x mais lenta e rede 4G lenta: LCP 1,38 s, CLS 0, nenhum JavaScript na página (então nada de bloqueio de thread). Essas métricas ficam dentro da faixa de nota acima de 95, mas a nota numérica da categoria Performance não foi gerada.
- O SEO só chega a 100 com `SITE_ENV=production`. Com `noindex`, o próprio Lighthouse reprova a indexação, por definição.

**Pendências:**
- `CtaBand` ligado às campanhas (Fase 4).
- Nota numérica de Performance do Lighthouse: gerar no Chrome (DevTools > Lighthouse) ou com o MCP numa versão que inclua a categoria.
- Logo, favicon e `og:image` padrão do site (em aberto).

### Fase 2: Deploy e acesso (2026-12-06)

**Feito:**
- `wrangler.jsonc` com `workers_dev` e `preview_urls` explícitos e `observability` desligada. Continua sem `main`.
- `.nvmrc` fixado em 22.23.4, versão que já vem na imagem do Workers Builds.
- `robots.txt` por ambiente: `src/pages/robots.txt.ts` usa `robotsTxt()` de `src/lib/seo.ts` (com testes). Fora de `production` fica `Disallow: /`. Coberto também por E2E.
- 4 categorias provisórias (`vocabulario`, `expressoes`, `gramatica`, `carreira`), com imagem padrão 1200x630 gerada com o `sharp` (fundo da cor da marca e nome da categoria).
- `docs/DEPLOY.md` com a configuração do Workers Builds, a rotina de publicação e o rollback.

**Decisões:**
- **Sem Cloudflare Access no POC.** O link precisa abrir para a liderança sem login. A proteção é `noindex`, `robots.txt` e a faixa de POC. Avaliar o Access nos previews em produção (seção 14 do PROJETO.md).
- **Build `npm ci && npm run build` com `SKIP_DEPENDENCY_INSTALL=1`.** A doc da Cloudflare não garante que a instalação automática rode `npm ci`; assim o lockfile sempre manda.
- **Mesmas variáveis para produção e previews** (`SITE_ENV=preview`, `SITE_URL` de produção). O canonical dos previews aponta para produção, o que não importa porque tudo está com `noindex`. Os previews ainda recebem `X-Robots-Tag: noindex` da própria Cloudflare.
- **`SITE_URL` validada no build** (`src/lib/site-url.ts`, com testes). No primeiro deploy a variável foi salva com um ponto no final, e o canonical saiu `...workers.dev./`. Agora o build falha com a explicação em vez de publicar canonical errado.
- **Bloco `"previews": {}` no `wrangler.jsonc`.** O `wrangler preview` (beta aberto) recusa a config sem ele. O primeiro build de preview falhou por isso.
- **Observability desligada.** Sem código para observar, e assim não guardamos log de requisição (LGPD).
- **Categorias e imagens são provisórias.** Os slugs do blog antigo ainda precisam de confirmação no Search Console (seção 8 do PROJETO.md).

**Verificado no preview** (`fase-2-deploy-blog-fluencypass-poc...workers.dev`): status 200, `X-Robots-Tag: noindex` da Cloudflare, meta robots `noindex, nofollow`, canonical correto, faixa de POC, `robots.txt` só com o nosso conteúdo (`Disallow: /`) e 404 real. A Cloudflare comenta a URL no PR e cria o check "Workers Builds".

**Pendências:**
- Conferir em produção, depois do merge deste PR: `robots.txt` com `Disallow: /` e canonical sem ponto. O preview já passou nos dois, e a produção já tem `noindex`, faixa de POC e 404.
- Logo, favicon e `og:image` padrão continuam em aberto, por decisão do responsável.

### Fase 1: Fundação (2026-12-06)

**Feito:**
- Projeto Astro 7 instalado manualmente na pasta que já existia, sem o wizard `create astro`, para não trazer arquivos de template. TypeScript em `astro/tsconfigs/strict`.
- `astro.config.mjs`:
  - `site` vindo de `SITE_URL`, `output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`
  - `prerenderConflictBehavior: 'error'`
  - `SITE_ENV` validado por `astro:env`
  - fontes da marca
- Content collections `blog`, `authors`, `categories` e `campaigns` conforme a seção 9 do PROJETO.md, com mensagens de erro em pt-BR. Autor padrão `equipe-fluencypass`.
- Tokens da Pulse copiados sem alteração. `tokens.css` com escala tipográfica, espaçamento e cores semânticas que apontam para a Pulse. `global.css` com foco visível, skip link e `prefers-reduced-motion`.
- `BaseLayout` com `SeoHead`, `JsonLd` e `PocBanner`. Home e 404 provisórias.
- `src/lib/seo.ts` (canonical, title, robots por ambiente, JSON-LD de Organization, WebSite, BreadcrumbList e BlogPosting, serialização segura) com testes.
- `scripts/check-content.mjs` com a regra (a): bloqueia HTML ativo, `javascript:`/`vbscript:`/`data:text/html`, entidades numéricas e arquivos que não sejam `.md`/`.yaml`. Pega tag quebrada em várias linhas.
- E2E de fumaça (Playwright, 1440px e 390px) contra o `wrangler dev`: SEO da home, faixa de POC, skip link, fontes sem domínio externo, 404 com status 404 e `noindex`.
- `wrangler.jsonc` mínimo (só `assets`, sem `main`), adiantado da Fase 2 porque o `preview` depende dele.

**Decisões:**
- **Astro 7 no lugar do 6.** A linha 6 parou na 6.4.8 (17/06/2026) e não recebe correção. O 7 está estável desde 22/06/2026. Para a Fase 1 as APIs são as mesmas. CLAUDE.md e PROJETO.md atualizados.
- **Fontes por `fontProviders.fontsource()`.** Zalando Sans e Instrument Sans variáveis, subset `latin`. O build baixa os arquivos e o site os serve de `/_astro/fonts/`, sem chamada a terceiros quando o leitor abre a página. Nenhum pacote npm de fonte. O preço é que o build depende de rede até o Fontsource.
- **Versões exatas respeitando o cooldown de 7 dias:**
  - astro 7.4.13, @astrojs/check 0.9.12, typescript 6.0.3, vitest 5.1.2, @playwright/test 1.65.1
  - Exceção: wrangler 4.171.0. A 4.169.0 trazia `ws` com vulnerabilidade alta (GHSA-37g9-w4hg-h9qr, DoS) via miniflare. Correção de segurança entra na hora, como manda a seção 5 do PROJETO.md.
  - TypeScript fica no 6, porque o `@astrojs/check` não aceita o 7.
- **`sharp` não foi declarado.** Ele vem como dependência opcional do `astro`.
- **Hardening do npm:** `.npmrc` com `save-exact=true` e `ignore-scripts=true`, que bloqueia `postinstall` das dependências. Build, preview e testes funcionam sem esses scripts.
- **Telemetria desligada:** `ASTRO_TELEMETRY_DISABLED=1` nos scripts do Astro e `send_metrics: false` no wrangler. O build não faz chamada de telemetria.
- **Referências quebradas derrubam o build.** O Astro 7 só registra no log uma referência a autor ou categoria inexistente e termina o build com sucesso. Criei `src/lib/content-references.ts` (função pura, testada) e `src/lib/content-integrity.ts`. A home chama a verificação, então o build falha com a lista do que está quebrado.
- **Nome de arquivo de conteúdo fora do padrão** (maiúscula, acento, `_`) faz o build falhar com instrução, em vez de o Astro normalizar o slug sem avisar.
- **Acréscimos ao schema da seção 9:** `defaultImageAlt` em `categories` e `imageAlt` em `campaigns` (obrigatório se houver imagem), porque toda imagem precisa de `alt`. `campaigns` também valida `endDate >= startDate`.

**Pendências:**
- Categorias (slugs e imagens padrão em `src/assets/blog/_defaults/`) antes da Fase 5. O `/novo-artigo` não cria categoria. (Resolvido na Fase 2 com categorias provisórias.)
- Logo, favicon e `og:image` padrão: o repositório não tem esses arquivos. `organizationJsonLd` já aceita a URL do logo.
- URL real do workers.dev em `SITE_URL` (Fase 2).
- Regra (b) do `guard:content`, de pastas por branch (Fase 7).
- As tags `<style>` inline geradas pelo `<Font>` e pelos estilos escopados pequenos precisam entrar nos hashes da CSP (Fase 6).

<!--
### Fase N: nome (AAAA-MM-DD)
**Feito:** ...
**Decisões:** decisão e motivo
**Pendências:** ...
-->
