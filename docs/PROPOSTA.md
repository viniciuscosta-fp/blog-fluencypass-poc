# Proposta: blog da Fluencypass em site estático, publicado por pull request

Site do POC: https://blog-fluencypass-poc.vinicius-costa-0bc.workers.dev/
Repositório (público): https://github.com/viniciuscosta-fp/blog-fluencypass-poc

## 1. Problema

O blog em WordPress foi invadido e está fora do ar. A hipótese principal é uma falha em plugin de terceiros, ainda em confirmação. Cada dia fora do ar custa tráfego orgânico: só o artigo `/story-ou-stories/` respondia por cerca de 24% do orgânico do blog.

Esse tipo de ataque depende de ter servidor, banco de dados, painel de login e plugins rodando. A proposta tira essas quatro coisas do caminho.

## 2. Proposta em uma frase

Trocar o WordPress por um site estático em Astro, com o conteúdo em arquivos versionados no GitHub e publicação por pull request, em que a IA faz o trabalho técnico e uma pessoa de marketing confere e publica.

```mermaid
flowchart LR
  A[Texto bruto<br/>arquivo ou issue] --> B[Claude Code<br/>/novo-artigo]
  B --> C[Pull request]
  C --> D[CI automático<br/>testes e segurança]
  C --> E[Preview com link próprio]
  D --> F{Merge}
  E --> F
  F --> G[Site no ar em ~1 min]
```

Não existe servidor de aplicação: a Cloudflare só entrega arquivos prontos. Não há banco nem painel de login para atacar.

## 3. Evidências do POC

| O que precisava provar | Evidência |
|---|---|
| É mais seguro | Sem servidor, banco ou login. Um PR com `<script>` num artigo ficou vermelho e bloqueado ([#16](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/pull/16)). Um PR de artigo que alterava configuração também ([#17](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/pull/17)). Push direto na branch principal é recusado, inclusive para o dono do repositório. CSP restritiva, sem `unsafe-inline`. |
| Uma pessoa de marketing opera sozinha | Os 5 artigos foram publicados pelo comando `/novo-artigo`: por arquivo ([#5](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/pull/5)) e por formulário de issue ([#6](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/issues/6) → [#7](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/pull/7)). Trocar a faixa de campanha é editar um arquivo YAML, sem mexer em código. |
| Não perde SEO | Mesmas URLs do blog antigo, canonical, JSON-LD (`BlogPosting`, `BreadcrumbList`), Open Graph, [sitemap](https://blog-fluencypass-poc.vinicius-costa-0bc.workers.dev/sitemap-index.xml) e [RSS](https://blog-fluencypass-poc.vinicius-costa-0bc.workers.dev/rss.xml). Redirect 301 real: `curl -I .../feed/` responde `301` para `/rss.xml`. Um teste automático confere tudo isso em todos os artigos a cada PR. |
| É rápido | Lighthouse (mobile) e PageSpeed Insights no artigo em produção: Performance 100, Acessibilidade 100, Boas práticas 100. Zero JavaScript na página. |
| Tem processo | Nada entra sem PR e sem o check `verify` verde (130 testes unitários, 77 de ponta a ponta, checagem de links). Cada PR ganha um preview. Todo o histórico de quem mudou o quê fica no GitHub. |
| Dá para manter | 8 dependências diretas, todas de uma lista aprovada. Dependabot mensal, com espera de 7 dias para versões novas. Ele já foi testado de verdade: propôs o TypeScript 7, incompatível, e o CI barrou ([#15](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/pull/15)). |
| Ajuda a recuperar o tráfego | Os 3 artigos de maior tráfego, escritos do zero, já estão nas URLs antigas: `/story-ou-stories/`, `/como-se-fala-branco-em-ingles-conheca-todas-as-cores/` e `/significado-de-good-morning/`. |

O site do POC sai com `noindex` de propósito, para não competir com o domínio oficial. Por isso o SEO do Lighthouse no site do POC é 66: a única falha é a página estar bloqueada para indexação. Num build em modo produção, sem o `noindex`, o SEO é 100.

## 4. Por que Astro e não Next.js

Para um site de conteúdo, o Astro entrega de fábrica o que o Next.js exige montar:
- validação do conteúdo no build: um artigo com campo errado não é publicado
- otimização de imagem em site estático
- zero JavaScript por padrão

O conteúdo é Markdown puro, então uma migração futura custa pouco. O Astro também renderiza componentes React em HTML estático, ou seja, os componentes da Pulse podem ser adotados depois sem trocar de framework.

## 5. Modelo operacional

- **Uma pessoa de marketing opera tudo:** artigos, campanhas e atualizações. Não há segundo aprovador nem aprovação de tecnologia na rotina.
- **O CI faz o papel de revisor.** A regra da branch principal exige PR e CI verde, com 0 aprovações humanas, e ninguém tem permissão para pular a regra.
- **Publicar um artigo:** colar o texto num formulário (ou salvar um arquivo), rodar um comando, conferir o preview e fazer o merge.
- **Manutenção:** cerca de 15 minutos por mês para revisar o PR do Dependabot. Correções de segurança chegam na hora.
- **Rollback:** em um clique no painel da Cloudflare.

O passo a passo está em `docs/OPERACAO.md`.

## 6. Riscos residuais

- **Dependências no build:** as dependências rodam código durante o build. Mitigação: poucas dependências, lockfile, `npm ci`, espera de 7 dias, scripts de instalação bloqueados, nenhum segredo no build e CSP.
- **Contas:** o acesso ao GitHub e à Cloudflare passa a ser o ativo crítico. Mitigação: 2FA e, em produção, um segundo administrador de emergência.
- **Operador único:** um erro de conteúdo que o CI não detecta pode ir ao ar. Mitigação: checklist no PR, preview obrigatório, histórico completo e rollback imediato.
- **IA e conteúdo:** um texto de entrada pode trazer instruções maliciosas, e a IA pode errar fatos. Mitigação: a entrada é tratada como dado não confiável, o CI restringe as pastas que um PR de artigo pode alterar e uma pessoa revisa o preview.
- **Limites encontrados no POC:**
  - a CSP vai numa tag `<meta>` (em produção, repetir num cabeçalho HTTP)
  - campanhas com data só mudam no próximo build (em produção, rebuild diário)
  - variáveis de build da Cloudflare ficam copiadas em cada branch (documentado)

## 7. Plano de recuperação

Começar pelas URLs que mais traziam tráfego, reescritas do zero e publicadas nos mesmos endereços. Os 3 primeiros artigos já estão prontos. Em seguida, levantar no Search Console a lista de URLs com tráfego e a de redirects necessários, e migrar por ordem de impacto.

## 8. Segundo beneficiário: Compare Escolas

O mesmo template serve ao Compare Escolas, com outro tema visual e outro repositório. O fluxo de publicação, o CI e as regras de segurança são os mesmos.

## 9. O que muda ao ir para a empresa

| Tema | POC | Produção |
|---|---|---|
| Repositório e Cloudflare | Contas pessoais | Contas da empresa |
| Domínio | `*.workers.dev` com `noindex` | Subdomínio oficial, indexável |
| Acesso | Só o autor | Marketing opera; tecnologia como administrador de emergência, sem aprovar a rotina |
| Continuidade | Depende do autor | 2FA em todas as contas e runbook de 1 página |
| Acervo e redirects | 5 artigos e redirects de exemplo | Migração por tráfego e lista completa de redirects |
| Campanhas com data | Rebuild manual | Rebuild diário automático |
| Analytics, leads e GTM | Fora do POC | Com a CSP ajustada e controle de quem publica |
| Componentes Pulse | Só os tokens de cor e tipografia | Opcional, renderizados em HTML estático |

## 10. Custo

Zero em ferramentas no volume atual: planos gratuitos do GitHub (repositório público) e da Cloudflare. O custo real é o tempo de quem opera, estimado em minutos por artigo e cerca de 15 minutos por mês de manutenção. Se o repositório for privado na conta da empresa, entra o plano pago do GitHub da organização.
