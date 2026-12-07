# Deploy

O site é publicado pelo **Workers Builds** da Cloudflare, conectado a este repositório. Não há servidor: o Worker só serve os arquivos estáticos de `dist/` (o `wrangler.jsonc` não tem `main`).

| Branch | Para onde vai |
|---|---|
| `main` | Produção: `https://blog-fluencypass-poc.<subdominio>.workers.dev/` |
| qualquer outra (PR) | Preview estável por branch: `https://<branch>-blog-fluencypass-poc.<subdominio>.workers.dev/` (ex.: `fase-2-deploy-...`). Cada build também ganha uma URL fixa `https://<id>-blog-fluencypass-poc...` |

Durante o POC, produção e previews saem com `noindex` e `robots.txt` com `Disallow: /`.

## Configuração inicial (uma vez)

1. Cloudflare > Workers & Pages > Create > Import a repository > GitHub. No GitHub, autorize **só** o repositório `blog-fluencypass-poc`.
2. Worker name: `blog-fluencypass-poc`. Precisa ser igual ao `name` do `wrangler.jsonc`, senão o build falha.
3. Production branch: `main`.
4. Comandos:
   - Build command: `npm ci && npm run build`
   - Deploy command: `npx wrangler deploy`
   - Non-production branch deploy command: `npx wrangler preview`
5. Em Settings > Build > Branch control, marque **Enable Preview Builds**.
6. Em Settings > Build > Build variables, crie:

   | Variável | Valor | Por quê |
   |---|---|---|
   | `SKIP_DEPENDENCY_INSTALL` | `1` | A instalação automática é desligada para o build rodar `npm ci` com o lockfile |
   | `SITE_ENV` | `preview` | Qualquer valor diferente de `production` mantém o `noindex` |
   | `SITE_URL` | `https://blog-fluencypass-poc.<subdominio>.workers.dev` | Base do canonical e das URLs absolutas |

   A `SITE_URL` não pode terminar com ponto nem ter caminho depois do domínio. Um valor fora desse formato faz o build falhar com mensagem explicando o problema.

   **Atenção:** além das variáveis de produção e da base de previews, cada branch que já teve build guarda uma cópia própria das variáveis. Ao mudar um valor, confira também as branches com PR aberto, senão elas continuam usando o valor antigo.

   Nenhuma dessas variáveis é segredo. O build não precisa de token além do que a própria Cloudflare gera para o deploy.

O Node vem do `.nvmrc` (22.23.4). O `npx wrangler preview` exige o bloco `"previews": {}` no `wrangler.jsonc`, que já está lá; não remova.

## Arquivos servidos pela Cloudflare

- `public/_redirects`: redirects 301. Um por linha: `origem destino 301`. Até 2.100 regras; acima disso, Bulk Redirects da Cloudflare.
- `public/_headers`: cabeçalhos de segurança e cache. No build, o Astro acrescenta `X-Robots-Tag: noindex` quando `SITE_ENV` não é `production`.
- A CSP vai numa tag `<meta>` gerada pelo Astro em cada página (`security.csp` no `astro.config.mjs`). `frame-ancestors` fica no `_headers`, porque não funciona em `<meta>`.

## Rotina

- **Publicar:** merge do PR na `main`. O build roda e o site atualiza em cerca de 1 minuto.
- **Conferir antes:** cada PR recebe um comentário da Cloudflare com a URL de preview e um check com o status do build.
- **Rollback:** Workers & Pages > `blog-fluencypass-poc` > Deployments > escolha uma versão anterior > Rollback. O site volta na hora, sem novo build. Depois, reverta o commit na `main` com um PR, para o próximo deploy não trazer o problema de volta.

## Se o build falhar

- Abra o log em Workers & Pages > `blog-fluencypass-poc` > Builds.
- Erro de schema ou de referência de conteúdo: o log indica o arquivo e o campo. O mesmo erro aparece em `npm run build` local.
- Erro de nome do Worker: confira o passo 2.
