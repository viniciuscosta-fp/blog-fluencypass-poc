# Projeto: Blog Fluencypass em Astro

Documento de referência do POC. O `CLAUDE.md` traz as regras; este arquivo traz o que construir, em que ordem e como saber que ficou pronto.

## 1. Contexto

O blog da Fluencypass, em WordPress, foi invadido e está fora do ar. A hipótese principal é uma falha em plugin de terceiros (ainda em confirmação). A proposta é trocar a stack por um site estático em Astro, com conteúdo versionado no GitHub e publicação por pull request, com a IA fazendo o trabalho técnico de formatar e publicar.

O POC é uma iniciativa individual de marketing, feita fora da infraestrutura da empresa: repositório e contas pessoais do autor, sem acesso ao código ou ao servidor antigo.

## 2. Objetivo e entrega

**Objetivo:** validar a ideia com a liderança e entregar a tecnologia um pacote pronto para decisão.

**Entrega (segunda de manhã), em ordem de prioridade:**
1. Link do site no ar (`*.workers.dev`)
2. Link do repositório público
3. `docs/PROPOSTA.md`: documento de 1 a 2 páginas que circula sem o autor na sala (seção 13)
4. Vídeo de 2 a 3 minutos do fluxo de publicação (o menos prioritário)

## 3. O que o POC precisa provar

| Afirmação | Evidência |
|---|---|
| É mais seguro | Sem servidor, banco ou painel de login. PR com `<script>` num artigo, ou alterando configuração numa branch de artigo, é barrado pelo CI |
| Uma pessoa de marketing opera sozinha | Publicação de artigo e troca de campanha sem tocar em código, pelo Claude Code |
| Não perde nada de SEO | Mesmas URLs do blog antigo, canonical, JSON-LD, sitemap e meta tags no código-fonte, 301 real com `curl -I` |
| É rápido | Lighthouse acima de 95 nas quatro categorias na página de artigo |
| Tem processo | Nada entra em `main` sem PR e CI verde, preview por PR, histórico completo de quem mudou o quê |
| Dá para manter | Poucas dependências, Dependabot mensal com cooldown, documentação e caminho claro para produção |
| Ajuda a recuperar o tráfego | Os 3 artigos de maior tráfego do blog antigo, reescritos do zero, nas mesmas URLs |

## 4. Escopo

**Dentro**
- Layout provisório com a identidade Pulse: home, artigo, categoria e 404
- 5 artigos: 3 nos slugs de maior tráfego do blog antigo, escritos do zero, e 2 evergreen com slugs novos
- SEO técnico completo nos templates
- Collection de campanhas com um tipo (faixa de CTA no fim do artigo, com período)
- Fluxo de publicação por arquivo ou por issue, com `/novo-artigo`
- CI com checks de segurança, qualidade e SEO; ruleset em `main`; Dependabot
- Deploy em `*.workers.dev` com preview por PR, faixa de POC e, se couber, Cloudflare Access
- `docs/PROPOSTA.md`, README e vídeo

**Fora**
- Domínio real, migração do acervo e lista completa de 301
- Comentários, busca, formulários e captura de leads (respondido verbalmente: entra em produção com a CSP ajustada)
- Analytics e GTM
- Design definitivo e componentes React da Pulse
- Página de autor
- IA rodando no GitHub Actions (sem API no POC; ver seção 15)
- SpecKit (em produção, a evolução segue o pipeline do time)

## 5. Modelo operacional

- **Uma pessoa opera tudo**, hoje e no futuro: conteúdo, campanhas, dependências e layout. Não existe segundo aprovador nem aprovação de tecnologia.
- **A rede de segurança é automática:** ruleset em `main` com PR obrigatório, CI verde obrigatório, sem push direto e sem force push, 0 aprovações. O CI faz o papel do revisor.
- **Publicação:** o texto chega por arquivo em `entrada/` ou por issue (Issue Form "Novo artigo"). Quem opera roda `/novo-artigo` no Claude Code (terminal, app desktop ou web), confere o preview e faz o merge. Quem não é técnico usa o Claude Code pelo app ou pela web, sem terminal.
- **Campanhas:** arquivo YAML em `src/content/campaigns/`, validado por schema. Trocar campanha não muda código.
- **Dependências:** Dependabot agrupado em 1 PR por mês, com cooldown de 7 dias (só versões publicadas há pelo menos uma semana). Correções de segurança chegam na hora. Merge depois do CI verde e de uma revisão do diff pelo Claude Code. Cerca de 15 minutos por mês.

## 6. Decisões técnicas

| Decisão | Motivo |
|---|---|
| Astro 7 estático, sem adapter | Remove a superfície de ataque de servidor. Astro é mantido pelo time que hoje está na Cloudflare |
| Astro, não Next.js | Para site de conteúdo, o Astro entrega de fábrica: schema de conteúdo validado no build, otimização de imagem em modo estático (o export do Next não otimiza sem loader externo) e zero JS por padrão. O conteúdo é Markdown puro, então migrar depois custa pouco. O Astro também renderiza componentes React em HTML estático, então adotar os componentes da Pulse no futuro não exige trocar de framework |
| Cloudflare Workers com Static Assets | Recomendação atual da Cloudflare para projetos novos; aceita `_redirects` e `_headers`. Plano B: Cloudflare Pages |
| Markdown e YAML, sem MDX | MDX permite importar componentes e código no conteúdo |
| Imagens em `src/assets/` | Só o que está em `src/` passa pela otimização do `astro:assets` |
| Tokens da Pulse copiados, sem o pacote | O pacote é React + Tailwind e traria dependências sem uso. O arquivo de tokens é CSS puro, MIT |
| Sem framework de UI e sem Tailwind | Menos dependências, menos JS, menos supply chain |
| CSP pela API nativa do Astro 7 | Defesa em profundidade sem dependência extra |
| Fontes self-hosted | Performance e LGPD (nenhuma chamada a terceiros ao abrir a página) |
| Atomic Design | Padrão de frontend da empresa |
| Vitest + Playwright | Padrão de testes da empresa |
| Campanhas como collection | Mantém a rotina de marketing dentro do fluxo de conteúdo |

## 7. Dependências permitidas

- `astro`, `@astrojs/sitemap`, `@astrojs/rss`, `@astrojs/check`, `typescript`
- `sharp`, se o Astro pedir para o serviço de imagens
- Dev: `vitest`, `@playwright/test`, `wrangler`
- Opcional: `@axe-core/playwright`
- No CI, sem dependência npm: `lycheeverse/lychee-action` (links quebrados, modo offline sobre `dist/`)

Qualquer outra precisa de aprovação.

## 8. Estrutura de URLs

| Página | URL | Status |
|---|---|---|
| Home | `/` | |
| Artigo | `/{slug}/` | Confirmado pelo Semrush |
| Categoria | `/category/{slug}/` | Padrão do WordPress, a confirmar no Search Console |
| Paginação | `/page/{n}/` e `/category/{slug}/page/{n}/` | Padrão do WordPress |

## 9. Modelo de conteúdo

### `blog` (`src/content/blog/{slug}.md`)

| Campo | Tipo | Regra |
|---|---|---|
| `title` | string | obrigatório, até 70 caracteres (ideal até 60) |
| `description` | string | obrigatório, entre 120 e 160 caracteres |
| `pubDate` | date | obrigatório |
| `updatedDate` | date | opcional; vira `dateModified` e `lastmod` |
| `author` | referência a `authors` | obrigatório |
| `category` | referência a `categories` | obrigatório |
| `tags` | string[] | opcional, até 5 |
| `heroImage` | image() | opcional; sem ela, usa a imagem padrão da categoria |
| `heroAlt` | string | obrigatório se houver `heroImage` |
| `canonical` | URL | opcional, só para conteúdo republicado |
| `noindex` | boolean | padrão `false` |
| `draft` | boolean | padrão `false` |
| `faq` | `{ question, answer }[]` | opcional; seção de perguntas no fim do artigo |

O slug é o nome do arquivo: minúsculo, sem acento, com hífens.

### `authors` (`src/content/authors/{slug}.yaml`)
`name`, `role`, `bio` (até 200 caracteres), `avatar` (opcional). No POC: um autor "Equipe Fluencypass".

### `categories` (`src/content/categories/{slug}.yaml`)
`name`, `description`, `defaultImage`, `order`.

### `campaigns` (`src/content/campaigns/{slug}.yaml`)

| Campo | Tipo | Regra |
|---|---|---|
| `type` | enum | só `article-cta` no POC |
| `title` | string | obrigatório, até 80 caracteres |
| `text` | string | opcional, até 200 caracteres |
| `ctaLabel` | string | obrigatório |
| `ctaUrl` | URL | obrigatório, `https` |
| `image` | image() | opcional |
| `startDate` / `endDate` | date | obrigatório; fora do período a campanha não aparece |
| `categories` | referência[] | opcional; vazio = todas |
| `priority` | number | desempate quando há mais de uma ativa |

A seleção da campanha ativa fica em `src/lib/campaigns.ts`, com teste. Ela é avaliada no build: uma campanha que começa ou termina exige rebuild (em produção, um cron diário resolve).

## 10. Fases

Estimativa total: cerca de 9 a 10 horas.

### Fase 0: Preparação (sábado à noite, ~30 min, fora do Claude Code)

- [ ] 2FA ativo no GitHub
- [ ] Repositório **público** na conta pessoal, com o kit na raiz
- [ ] Conta Cloudflare pessoal (e-mail da empresa), plano gratuito
- [ ] Plugin `frontend-design` instalado no Claude Code
- [ ] Rascunhos brutos dos 5 artigos em `entrada/` (podem ser escritos com ajuda de IA; o fluxo cuida da formatação)

### Fase 1: Fundação (~1h)

Entregas: projeto Astro 7 com TypeScript strict; `astro.config.mjs` com `site`, `trailingSlash` e `build.format`; content collections da seção 9; `pulse-tokens.css` copiado de `docs/marca/`; fontes da marca; `BaseLayout` com `SeoHead` e `PocBanner`; `src/lib/seo.ts` com testes; scripts npm do `CLAUDE.md`; `.gitignore` com `entrada/`, `.env*` e `.dev.vars`; README explicando que é um POC interno.

Aceite:
- [ ] `npm run check`, `npm run test` e `npm run build` passam
- [ ] Frontmatter inválido faz o build falhar com mensagem clara
- [ ] Nenhuma dependência fora da lista

### Fase 2: Deploy e acesso (~45 min)

Entregas: `wrangler.jsonc` só com `assets` (`directory: ./dist`, `not_found_handling: "404-page"`); Workers Builds conectado ao GitHub, com produção a partir de `main` e preview por branch; `SITE_ENV` diferente de `production` em tudo; Cloudflare Access no `workers.dev` se sair em até 30 minutos.

Aceite:
- [ ] Push em `main` publica no `*.workers.dev`
- [ ] Um PR gera URL de preview própria
- [ ] Site com `noindex`, `robots.txt` com `Disallow: /` e faixa de POC visível

### Fase 3: Layout provisório (teto de 1h30)

Ordem: artigo, home, categoria, 404. Usar a skill `frontend-design` com a direção da seção 11.

Entregas: componentes em Atomic Design; artigo com breadcrumb, `h1`, byline, imagem, sumário, corpo com `prose.css`, faixa de campanha, FAQ e relacionados; home com destaque e grade; categoria com paginação; header com menu mobile acessível; footer.

Aceite:
- [ ] Legível e coerente em 1440px e 390px
- [ ] Zero JS no artigo, ou só o do menu
- [ ] Navegação por teclado no menu
- [ ] Lighthouse do artigo acima de 95 nas quatro categorias

Se o teto estourar, pare e siga; design não é o foco.

### Fase 4: Publicação e campanhas (~1h)

Entregas:
- `/novo-artigo` ajustado ao schema final, aceitando arquivo (`entrada/x.md`) ou issue (`#12`, lida com `gh issue view`)
- Issue Form `.github/ISSUE_TEMPLATE/novo-artigo.yml`: título sugerido, texto (textarea), categoria (dropdown), observações
- Collection `campaigns` e componente `CtaBand` lendo a campanha ativa
- Uma campanha de exemplo ativa e uma expirada (prova o filtro por período)

Aceite:
- [ ] `/novo-artigo` funciona a partir de arquivo e a partir de issue
- [ ] Trocar a campanha ativa é só editar YAML
- [ ] Teste unitário de `campaigns.ts` cobre período, categoria e prioridade

### Fase 5: Conteúdo (~1h)

Entregas: 5 artigos publicados pelo próprio `/novo-artigo`, cada um num PR:
- `/story-ou-stories/` (cerca de 24% do tráfego orgânico do blog antigo)
- `/como-se-fala-branco-em-ingles-conheca-todas-as-cores/`
- `/significado-de-good-morning/`
- 2 evergreen com slugs novos (sugestão: phrasal verbs e inglês para entrevista de emprego)

Aceite:
- [ ] Conteúdo escrito do zero, sem preço, oferta ou promessa da empresa
- [ ] Os 3 primeiros com os slugs exatamente iguais aos antigos
- [ ] Links internos relativos entre os artigos

### Fase 6: SEO técnico (~1h)

Entregas: sitemap, RSS, `robots.txt` por ambiente, JSON-LD de todas as páginas, `public/_redirects` com 2 ou 3 exemplos (ex.: `/category/antiga/` → `/category/nova/`), `public/_headers` com cabeçalhos de segurança, cache e `X-Robots-Tag`, CSP pela API do Astro.

Aceite:
- [ ] E2E valida em todo artigo: um `h1`, title, description, canonical absoluto com barra final, `og:image` e JSON-LD que faz parse
- [ ] `curl -I` numa URL de exemplo retorna 301 com o `Location` certo
- [ ] URL inexistente retorna 404
- [ ] Sitemap sem rascunhos e sem `noindex`

### Fase 7: CI, ruleset e Dependabot (~1h15)

Entregas:
- `.github/workflows/ci.yml` em todo PR: `npm ci`, check, test, build, `guard:content`, E2E e lychee. Permissões mínimas, actions por SHA, sem `pull_request_target`
- `scripts/check-content.mjs`: (a) bloqueia os padrões proibidos em `.md` e `.yaml`; (b) em branches `artigo/*` e `campanha/*`, falha se o PR alterar arquivo fora das pastas de conteúdo
- Ruleset em `main`: PR obrigatório, CI obrigatório, bloqueio de push direto e de force push, 0 aprovações
- Dependabot (npm e GitHub Actions): mensal, agrupado, `cooldown` de 7 dias
- Template de PR com checklist de revisão
- Configuração do repositório: exigir aprovação para workflows vindos de forks

Aceite:
- [ ] PR de teste com `<script>` num artigo fica vermelho e não pode ser mergeado
- [ ] PR de teste em `artigo/*` alterando `astro.config.mjs` fica vermelho
- [ ] Push direto em `main` é recusado

### Fase 8: Entrega (~1h30)

Entregas: `docs/PROPOSTA.md` (seção 13), README final, vídeo de 2 a 3 minutos (publicar um artigo do texto bruto ao ar e mostrar o PR malicioso barrado).

## 11. Direção visual provisória

- Base clara (`--color-base-white`, cinzas da Pulse), cor da marca `--color-brand-500` (#D04649) para CTA, links e destaques, com `--color-brand-50` em fundos suaves
- Títulos em Zalando Sans 700 com tracking `--tracking-tight`; texto em Instrument Sans 400, 16 a 18px no corpo do artigo, linha de 65 a 75 caracteres
- Raio `--radius-base` em cards e botões
- Princípios da Pulse que valem aqui: hierarquia clara no topo, cor e movimento só com propósito, performance como requisito de design, `prefers-reduced-motion` respeitado
- Nada de animação no POC além de transições de hover

## 12. Roteiro da apresentação (10 min)

1. **O problema (1 min).** Blog invadido e fora do ar; por que essa classe de ataque some sem servidor nem plugin.
2. **A arquitetura (2 min).** Texto → IA → PR → CI → preview → merge → no ar.
3. **Publicação ao vivo (3 min).** Texto bruto vira artigo publicado. Troca de campanha editando um arquivo. Vídeo como plano B.
4. **Ataque simulado (1 min).** PR com `<script>` e PR alterando configuração, ambos barrados.
5. **Qualidade e recuperação (1 min).** Lighthouse, código-fonte com canonical e JSON-LD, os 3 artigos de maior tráfego já nas URLs antigas.
6. **Caminho para produção (2 min).** Seção 14.

## 13. Conteúdo de `docs/PROPOSTA.md`

1. Problema e contexto (o ataque, o blog fora do ar, o custo em tráfego)
2. Proposta em uma frase e diagrama do fluxo
3. Evidências do POC (tabela da seção 3, com links)
4. Por que Astro e não Next.js
5. Modelo operacional: uma pessoa de marketing, CI como revisor, esforço mensal de manutenção
6. Riscos residuais, com honestidade (seção 16)
7. Plano de recuperação: começar pelas URLs de maior tráfego; os 3 primeiros artigos já estão prontos
8. Compare Escolas como segundo beneficiário (mesmo template, outro tema e outro repositório)
9. O que muda ao ir para a empresa (seção 14)
10. Custo: zero em ferramentas no volume atual (planos gratuitos de GitHub público e Cloudflare); o custo real é o tempo de operação

## 14. O que muda quando for para a empresa

| Tema | POC | Produção |
|---|---|---|
| Repositório | Público, conta pessoal | Organização da empresa (privado com plano pago, ou público) |
| Cloudflare | Conta pessoal | Conta da empresa |
| Acesso | Só o autor; site público com `noindex`, sem Cloudflare Access | Marketing opera; tecnologia como administrador de emergência, sem aprovar nada. Avaliar Cloudflare Access nos previews |
| Continuidade | Depende do autor | 2FA em todas as contas e runbook de 1 página (deploy, rollback, acesso, incidente) |
| Domínio | `*.workers.dev`, `noindex` | Subdomínio oficial, `SITE_ENV=production` |
| Acervo | 5 artigos | Migração priorizada por tráfego |
| Redirects | Exemplos | Lista completa; acima do limite do `_redirects`, Bulk Redirects da Cloudflare |
| 410 para conteúdo podado | Não | Exige um Worker mínimo; decidir se vale ou usar 301/404 |
| Campanhas com data | Rebuild manual | Cron diário de rebuild |
| Leads, analytics, GTM | Não | Com CSP ajustada e controle de quem publica containers |
| Componentes Pulse | Só tokens | Opcional: React renderizado em HTML estático pelo Astro |

## 15. Possibilidade futura (fora do plano)

Rodar a IA dentro do GitHub Actions, sem ninguém abrir o Claude Code, usando um modelo com API gratuita: GitHub Models (o token nativo do Actions já autentica, com limite de uso, e só gera texto, então precisaria de um script que abre o PR) ou a action oficial do Gemini CLI (age como agente, com chave gratuita do Google AI Studio). Avaliar qualidade e termos de uso dos dados antes.

## 16. Riscos residuais

- **Supply chain no build:** as dependências rodam código durante o build e podem injetar script no HTML ou roubar credenciais do ambiente de build. Mitigação: poucas dependências, lockfile, `npm ci`, cooldown de 7 dias, nenhum segredo no build, CSP.
- **Contas:** o acesso às contas passa a ser o ativo crítico. Mitigação: 2FA e, em produção, segundo administrador.
- **Operador único:** sem segundo revisor, um erro de conteúdo passa se o CI não pegar. Mitigação: checklist no PR, preview obrigatório, histórico e rollback em um clique.
- **IA e conteúdo:** prompt injection no texto de entrada e erros factuais. Mitigação: entrada tratada como não confiável, pastas restritas pelo CI, revisão humana do preview antes do merge.
