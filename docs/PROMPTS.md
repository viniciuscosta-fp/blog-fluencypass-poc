# Guia de execução no Claude Code

Um prompt por fase. Cada fase numa sessão limpa (`/clear` entre fases), começando em plan mode (Shift+Tab até aparecer "plan mode").

## Sábado à noite (Fase 0)

1. Crie o repositório público, clone e copie o kit para a raiz: `CLAUDE.md`, `.claude/`, `.mcp.json` e `docs/`.
2. Abra o Claude Code na pasta e aprove o MCP `astro-docs` quando ele pedir.
3. Instale o plugin de design: `/plugin install frontend-design@claude-plugins-official` (se o marketplace oficial não estiver adicionado, rode antes `/plugin marketplace add anthropics/claude-plugins-official`).
4. Gere os 5 rascunhos brutos em `entrada/` (pode ser numa sessão separada do Claude, não no repositório). Escreva como um redator escreveria: texto corrido, sem frontmatter, sem Markdown caprichado. Nomeie os arquivos pelo slug: `story-ou-stories.md`, `como-se-fala-branco-em-ingles-conheca-todas-as-cores.md`, `significado-de-good-morning.md` e os 2 evergreen.

## Fase 1: Fundação

```
Leia CLAUDE.md e as seções 7, 9 e a Fase 1 de docs/PROJETO.md.
Crie o projeto Astro 6 nesta pasta (o repositório já existe e já tem arquivos).
Antes de instalar qualquer coisa, consulte o MCP astro-docs sobre: create astro em pasta existente,
content collections no Astro 6 (content.config.ts, loaders, astro/zod, reference, image()),
API de fontes (Zalando Sans e Instrument Sans, self-hosted), trailingSlash e build.format.
Proponha o plano com a lista exata de dependências e de arquivos. Não instale nada antes da minha aprovação.
```

Ao final:

```
Rode npm run verify. Crie um artigo de teste com description de 20 caracteres e mostre
que o build falha com mensagem clara. Apague o teste. Atualize docs/PROGRESSO.md e abra o PR da fase.
```

## Fase 2: Deploy e acesso

```
Fase 2 de docs/PROJETO.md. Consulte o astro-docs sobre deploy estático na Cloudflare e configure
o wrangler.jsonc só com assets (sem main, sem adapter). Me passe o passo a passo do painel da
Cloudflare para: conectar o repositório via Workers Builds com produção em main e preview por branch,
definir SITE_ENV e, se for simples, proteger o workers.dev com Cloudflare Access liberado só para o meu e-mail.
```

## Fase 3: Layout provisório

```
Fase 3 e seção 11 de docs/PROJETO.md. Use a skill frontend-design.
O design é provisório: teto de 1h30. Use só os tokens de src/styles/pulse-tokens.css e as fontes da marca.
Proponha a árvore de componentes em Atomic Design e comece pela página de artigo.
Ao terminar cada página, gere screenshots com Playwright em 1440px e 390px e me mostre.
```

## Fase 4: Publicação e campanhas

```
Fase 4 de docs/PROJETO.md. Ajuste .claude/commands/novo-artigo.md ao schema final,
crie o Issue Form, a collection campaigns com src/lib/campaigns.ts testado, o CtaBand
e duas campanhas de exemplo (uma ativa, uma expirada).
```

Teste o comando com um dos rascunhos e com uma issue criada pelo formulário.

## Fase 5: Conteúdo

Um artigo por vez, cada um vira um PR:

```
/novo-artigo entrada/story-ou-stories.md
```

Revise o preview de cada PR antes do merge. É o fluxo real; aproveite para gravar um deles para o vídeo.

## Fase 6: SEO técnico

```
Fase 6 de docs/PROJETO.md. Consulte o astro-docs sobre @astrojs/sitemap, @astrojs/rss,
endpoints estáticos (robots.txt) e a API de CSP do Astro 7.
Implemente e escreva os testes E2E listados nos critérios de aceite.
```

## Fase 7: CI, ruleset e Dependabot

```
Fase 7 de docs/PROJETO.md. Crie o workflow de CI, scripts/check-content.mjs com testes,
dependabot.yml (mensal, agrupado, cooldown de 7 dias) e o template de PR.
Fixe as actions por SHA, permissions mínimas, sem pull_request_target.
Me dê o passo a passo do ruleset de main e da configuração de workflows de forks no GitHub.
Depois crie dois PRs de teste que devem falhar: um com <script> num artigo,
outro em artigo/teste alterando astro.config.mjs.
```

## Fase 8: Entrega

```
Fase 8 e seção 13 de docs/PROJETO.md. Escreva docs/PROPOSTA.md com base em docs/PROGRESSO.md,
nos PRs e nos resultados reais (Lighthouse, testes, links). No máximo 2 páginas, linguagem para
liderança não técnica, com uma seção curta para tecnologia. Atualize o README com links e
instruções de operação.
```

## Revisão ao fim de cada fase

```
Use um subagente para revisar o diff desta branch contra as regras do CLAUDE.md
e os critérios de aceite da fase em docs/PROJETO.md. Liste violações e itens não atendidos.
```

## Hábitos que evitam retrabalho

- Uma fase por sessão. Contexto longo piora as respostas.
- Plano aprovado antes de código, sempre.
- Quando o Claude errar algo que vale para o projeto inteiro, peça para registrar a regra no `CLAUDE.md`.
- Não aprove instalação de dependência fora da lista sem entender o motivo.
- Commit ao fim de cada parte que funciona; é o seu ponto de retorno.
- Se uma fase estourar o tempo, registre a pendência em `docs/PROGRESSO.md` e siga. A ordem de corte: vídeo, Cloudflare Access, polimento de layout.
