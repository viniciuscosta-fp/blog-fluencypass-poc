# Roteiro do vídeo (2 a 3 minutos)

Objetivo: mostrar um texto bruto virando artigo publicado e um ataque sendo barrado, sem jargão técnico.

## Antes de gravar

- **Texto novo, curto.** Os 5 artigos do POC já foram publicados. Prepare um texto de 3 ou 4 parágrafos sobre um tema simples (por exemplo, "how are you" e as formas de responder), sem preço, oferta ou promessa da empresa.
- **Escolha como o texto entra:**
  - **Por issue** (mais visual): deixe o formulário "Novo artigo" aberto, já preenchido, com o endereço desejado nas observações.
  - **Por arquivo:** salve em `entrada/{endereco}.md`.
- **Abas abertas:**
  1. o formulário da issue, se for por issue
  2. o terminal com o Claude Code na pasta do projeto
  3. a página de PRs do repositório
  4. o site: https://blog-fluencypass-poc.vinicius-costa-0bc.workers.dev/
  5. um PR de teste com `<script>` num artigo, aberto antes de gravar e fechado depois (o #16 está fechado e não mostra mais o botão de merge bloqueado; ele mostra o check vermelho e o motivo)
- **Opcional:** uma branch `campanha/demo` já com um YAML de campanha alterado, para a cena 5.
- Grave a tela em 1080p e com o zoom do navegador em 125%, para os textos ficarem legíveis.

## Cenas

| Tempo | Na tela | O que dizer |
|---|---|---|
| 0:00 a 0:15 | Home do site | "O blog antigo foi invadido e saiu do ar. Este é o blog novo: um site estático, sem servidor, sem banco e sem painel de login para invadir." |
| 0:15 a 0:45 | Issue preenchida, depois o terminal rodando `/novo-artigo #N` | "Quem escreve só manda o texto. No Claude Code, um comando formata o artigo sem reescrever e abre um pull request." |
| 0:45 a 1:10 | O PR: descrição, alertas, check `verify` rodando, comentário da Cloudflare | "O PR mostra o que mudou e roda testes automáticos de SEO e de segurança. A Cloudflare gera um link de preview só para esse PR." |
| 1:10 a 1:30 | O preview do artigo no celular (DevTools) e no computador | "Eu confiro o artigo como ele vai ficar. Se estiver certo, faço o merge." |
| 1:30 a 1:45 | Merge, depois o site atualizado com o artigo novo | "Em cerca de um minuto, o artigo está no ar." |
| 1:45 a 2:00 (opcional) | O YAML da campanha e a faixa no fim do artigo | "Trocar a faixa de campanha é editar este arquivo. Nada de código." |
| 2:00 a 2:30 | PR de teste com `<script>` num artigo: check vermelho, o motivo no log e o botão de merge bloqueado | "E se alguém tentar colocar código malicioso num artigo? O CI barra e o GitHub não deixa fazer o merge. Nem eu, que sou o dono, consigo enviar direto para o site sem passar por aqui." |
| 2:30 a 2:45 | `docs/PROPOSTA.md` no GitHub | "Os detalhes, as evidências e o caminho para produção estão na proposta, no repositório." |

## Plano B

Se a gravação ao vivo falhar, os PRs já existentes servem de demonstração:
- **Publicação por issue:** [issue #6](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/issues/6) e [PR #7](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/pull/7)
- **Ataque barrado:** [PR #16](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/pull/16) (`<script>`) e [PR #17](https://github.com/viniciuscosta-fp/blog-fluencypass-poc/pull/17) (configuração alterada)

## Depois de gravar

O artigo de demonstração fica publicado como conteúdo normal. Se não for desejado, abra um PR removendo o arquivo de `src/content/blog/`.
