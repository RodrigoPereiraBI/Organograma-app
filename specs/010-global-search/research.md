# Research: Pesquisa global entre organizações

## R1. Centrar o nó depois de abrir outra empresa

- **Decision**: no fim da reconstrução do diagrama (`org-graph.ts`), chamar `applySelection(true)` em vez de
  `applySelection(false)` quando há um nó selecionado.
- **Rationale**: ao abrir um resultado, `switchTo` muda a empresa e `select` muda a seleção logo a seguir. O effect
  da seleção corre enquanto o diagrama ainda tem a empresa antiga, não encontra o nó e não centra. A reconstrução,
  que é assíncrona, só destaca (`false`) e enquadra tudo (`fit`). Centrar no fim da reconstrução cobre este caso.
- **Efeito lateral aceite**: ligar "Empilhar subordinados" com alguém selecionado passa a centrar essa pessoa em vez
  de enquadrar tudo. É coerente: a pessoa selecionada continua à vista.
- **Alternatives considered**: esperar pela reconstrução no store (o store não sabe do diagrama); um flag "centrar
  depois" só para a navegação (mais estado para o mesmo resultado).

## R2. Escolher um resultado de organização

- **Decision**: abre a empresa, sem seleção, e limpa a pesquisa (`setQuery('')`; o campo esvazia-se pelo effect que
  já existe em `app.ts`).
- **Rationale**: a pesquisa mantém-se ao trocar de empresa (004 R2). Com "voda", a árvore da Vodafone ficaria vazia,
  porque nenhuma pessoa corresponde ao nome da empresa. Limpar mostra a organização inteira, que é o que se procura.
  Para resultados de pessoa, a pesquisa mantém-se (spec US1, cenário 4).
- **Alternatives considered**: manter a pesquisa (árvore vazia); fazer o nome da empresa corresponder a todas as
  suas pessoas (rejeitado na clarificação, opção B).

## R3. Onde vive a navegação

- **Decision**: `OrgStore.openResult(company: string, id?: string)`:
  1. se o filtro de categoria esconde `company`, `categoryFilter.set(null)` (sem passar por `setCategoryFilter`,
     que trocaria de empresa);
  2. `switchTo(company)`; se `current()` não for `company` (a troca foi cancelada por uma edição por guardar), pára;
  3. com `id`, `select(id)`; sem `id` (resultado de organização), limpa a seleção e a pesquisa.
- **Rationale**: hoje `openOther` na árvore chama `switchTo` e `select` sem verificar se a troca aconteceu. Se for
  cancelada e o mesmo id existir na empresa aberta, seleciona a pessoa errada. No store, a lógica fica testável.
- **Organização aberta como resultado**: `switchTo` não faz nada; limpa a seleção e a pesquisa (spec, edge case).

- **Nota (feature 011)**: `openResult` já não repõe o filtro de categoria; a empresa aberta fica sempre no menu
  e os filtros mantêm-se (011 research R3).

## R4. Indicar que há mais de 50

- **Decision**: a árvore chama `otherMatches(..., 51)`, mostra os primeiros 50 e, se houver 51, a nota "Há mais
  resultados; refine a pesquisa.".
- **Rationale**: uma linha, sem mudar a assinatura de `otherMatches`.

## R5. Controlo do âmbito

- **Decision**: um `<select>` nativo, "Todas as empresas" / "Empresa atual", à esquerda do campo de pesquisa. O
  placeholder passa a "Pesquisar pessoa, cargo, cliente ou empresa".
- **Rationale**: o cabeçalho já usa `<select>` nativos (categoria, empresa). A interface diz "empresa" em todo o
  lado (seletor, "Remover empresa", "Noutras empresas"), por isso os textos usam "empresa"; a spec diz
  "organização" para o mesmo conceito.
- **Alternatives considered**: `mat-button-toggle` (ocupa mais espaço no cabeçalho, que já está cheio).

## R6. "Sem resultados"

- **Decision**: quando a árvore da empresa aberta fica vazia mas há resultados noutras empresas, o texto passa a
  "Sem resultados nesta empresa". Sem nada em lado nenhum, mantém-se "Sem resultados".
- **Rationale**: hoje "Sem resultados" aparece por cima de resultados noutras empresas, o que confunde.
