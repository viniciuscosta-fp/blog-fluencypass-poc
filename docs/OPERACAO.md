# Operação do blog

Guia para quem publica. Tudo acontece por pull request (PR): nada vai ao ar sem você conferir o preview e fazer o merge.

Antes de começar, no terminal: `nvm alias default 22` (uma vez só). O blog precisa do Node 22.

## Publicar um artigo

**Por arquivo**
1. Salve o texto em `entrada/{endereco-do-artigo}.md`. O nome do arquivo vira o endereço: `entrada/story-ou-stories.md` publica em `/story-ou-stories/`. A pasta `entrada/` nunca vai para o GitHub.
2. Se tiver imagens, coloque numa pasta com o mesmo nome: `entrada/story-ou-stories/`.
3. No Claude Code: `/novo-artigo entrada/story-ou-stories.md`.

**Por issue** (para quem não usa o terminal ou para receber textos de outras pessoas)
1. No GitHub, em Issues > New issue > "Novo artigo", preencha o formulário. O repositório é público: nada de dado pessoal no texto.
2. No Claude Code: `/novo-artigo #numero-da-issue`.
3. Imagens anexadas na issue não são importadas; o artigo usa a imagem padrão da categoria.

**Depois, nos dois casos**
1. O comando abre um PR e mostra o link. Leia a seção "Alertas" do PR.
2. Em alguns minutos a Cloudflare comenta no PR com o link de preview. Abra e confira no celular e no computador. Use sempre o link desse comentário: quando o endereço do artigo é longo, a Cloudflare não cria o link curto da branch e só o do comentário funciona.
3. Se estiver tudo certo, faça o merge. O site atualiza em cerca de 1 minuto.
4. Se algo estiver errado, peça o ajuste no Claude Code citando o PR, ou feche o PR sem merge.

## Trocar a faixa de campanha

A faixa aparece no fim dos artigos. Ela vem dos arquivos em `src/content/campaigns/`; nenhum código muda.

1. Crie uma branch `campanha/{nome}` e copie `src/content/campaigns/exemplo-ativa.yaml` para `src/content/campaigns/{nome}.yaml`.
2. Edite os campos:

   | Campo | O que é |
   |---|---|
   | `title` | Título da faixa, até 80 caracteres |
   | `text` | Texto curto, até 200 caracteres (opcional) |
   | `ctaLabel` | Texto do botão, dizendo o que acontece ao clicar |
   | `ctaUrl` | Link do botão, sempre começando com `https://` |
   | `startDate` / `endDate` | Período no formato `AAAA-MM-DD`. O último dia vale inteiro |
   | `categories` | Opcional. Lista de categorias (`[vocabulario, carreira]`). Sem ela, aparece em todos os artigos |
   | `priority` | Se duas campanhas valem ao mesmo tempo, a de número maior aparece |

3. Abra o PR, confira a faixa no preview de um artigo e faça o merge.

Para encerrar uma campanha antes da data, mude o `endDate` para ontem ou apague o arquivo.

**Importante:** a campanha ativa é calculada quando o site é publicado. Uma campanha que começa ou termina num dia em que nada é publicado só muda no site no próximo merge. Se precisar da troca no dia exato, faça um merge naquele dia ou refaça o último build da `main` no painel da Cloudflare (Workers & Pages > `blog-fluencypass-poc` > Builds > último build da `main` > Retry). Republicar uma versão antiga em Deployments não serve: ela não recalcula a campanha.

## Atualizações de dependências (uma vez por mês)

O Dependabot abre até dois PRs por mês: um com os pacotes npm e outro com as GitHub Actions. Ele só propõe versões publicadas há pelo menos 7 dias. Correções de segurança chegam na hora, fora do calendário.

1. Espere o check `verify` terminar. Se estiver vermelho, não faça merge: peça ao Claude Code para investigar citando o PR.
2. Se estiver verde, peça ao Claude Code uma revisão do diff ("revise o PR #N do Dependabot") e confira o preview.
3. Faça o merge. São cerca de 15 minutos por mês.

## Se algo der errado

- **O PR ficou com o check `verify` vermelho:** o GitHub não deixa fazer o merge. Abra o check, vá até o passo que falhou e leia o final do log. Os casos mais comuns:
  - `guard:content`: há HTML proibido no texto (`<script>`, `<iframe>`, `style=` e similares) ou, numa branch `artigo/*` ou `campanha/*`, algum arquivo fora das pastas de conteúdo
  - `check` ou `build`: erro de schema (campo faltando, description curta, categoria que não existe); o log indica o arquivo e o campo
  - Links quebrados (lychee): um link interno aponta para um endereço que não existe
- **O PR ficou com o check "Workers Builds" vermelho:** o build falhou. Abra o link do check e leia o final do log; erro de conteúdo indica o arquivo e o campo.
- **Algo foi ao ar errado:** veja "Rollback" em `docs/DEPLOY.md`.
