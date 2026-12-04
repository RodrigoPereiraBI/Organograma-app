# Research — 002-org-tree-graph-view

## R1. Layout do diagrama: `breadthfirst` (incluído) vs `cytoscape-dagre`

- **Decision**: `breadthfirst`, com `roots: [rootId]`, `directed: true`, `spacingFactor` ~1.2 e
  `avoidOverlap: true`. Sem dependência nova.
- **Rationale**: dá exatamente "raiz no topo, um nível por faixa" (FR-012) e vem com o Cytoscape 3.x (princípio
  V). Os organogramas são árvores puras, que é o caso em que o `breadthfirst` funciona bem.
- **Alternatives**: `cytoscape-dagre` (dependência nova, mais compacto em árvores largas). Reavalia-se só se o
  quickstart G6 (árvore larga ou o export real da 003) mostrar sobreposições ou um resultado ilegível. Nesse caso,
  emenda-se este plan.

## R2. Diagrama só de leitura

- **Decision**: `autoungrabify: true`, `autounselectify: true`, `boxSelectionEnabled: false`,
  `minZoom: 0.1`, `maxZoom: 3`, `userZoomingEnabled`/`userPanningEnabled` ligados por defeito.
- **Rationale**: FR-013 e FR-015. A seleção não usa a seleção do Cytoscape: é aplicada por classes (`selected`,
  `path` e `faded`) a partir do `OrgStore.selectedId`, que é a única fonte de seleção (princípio III).

## R3. Sincronização

- **Elementos**: `toElements(root)` é uma função pura em `org.ts` (nós `{id, label}`, com label = `nome\ncargo`
  e sem clientes, segundo o FR-010, e arestas `pai→filho`). O
  componente faz `cy.json({elements})`, depois `layout().run()` e `fit()` quando o `root` muda (FR-016).
- **Seleção**: um `effect` sobre `selectedId` limpa as classes, aplica `selected` ao nó e `path` a
  `node.predecessors()` (com arestas dirigidas pai→filho, os predecessores são os antecessores e as ligações até à
  raiz), e chama `cy.animate({ center: { eles: node } }, { duration: 300 })` (FR-018).
- **Clique**: `cy.on('tap', 'node', e => store.select(e.target.id()))`. Um clique no fundo não faz nada (FR-019,
  FR-020). A árvore já abre os antecessores e faz `scrollIntoView` quando a seleção muda (feature 001, T023).
- **Pesquisa**: um `effect` sobre `filtered` calcula o `Set` de ids presentes e aplica a classe `faded` (opacidade
  0.2) aos nós e arestas que não estão no conjunto. Nada é escondido nem reposicionado (FR-021).

## R4. Tamanho do contentor

- **Decision**: um `ResizeObserver` no contentor chama `cy.resize()` (FR-026). O Cytoscape só reage a
  `window.resize`, e não às mudanças de tamanho das colunas.

## R5. jsdom e testes

- **Decision**: o `cytoscape()` só é criado quando existe `root` (no `effect`, e não no constructor). No smoke
  test do `App` não há dados, por isso o jsdom nunca chega a criar canvas. O diagrama valida-se no quickstart, e
  a conversão (`toElements`) e o conjunto de ids filtrados (`idsOf`) testam-se em Vitest.

## R6. Árvore com o aspeto do p360-app

- **Linhas**: 30 px fixos, `white-space: nowrap` e `text-overflow: ellipsis`. Indentação de 40 px (o default do
  `matTreeNodePadding`). Seleção com o fundo `rgba(0,0,0,.08)` e `box-shadow: inset 3px 0 0 #0096ad` (copiado de
  `p360-app/src/app/tree/tree.scss`).
- **Painel flutuante (FR-007)**: há um só painel `position: fixed` no componente (padrão do p360-app),
  alimentado por um signal `hovered {node, x, y}` em `mouseenter`/`focusin` do ícone e do nome e limpo em
  `mouseleave`/`focusout`. Se o painel ultrapassar o fundo da janela, desloca-se para cima. Tem
  `role="tooltip"` e `aria-describedby`.
- **Teclado (FR-009)**: o `mat-tree` já trata as setas e o Enter (`activation`) e põe `aria-level` e
  `aria-expanded`. Não há código novo.
- **Vazio (FR-008)**: o texto passa a ser "Sem dados disponíveis", como no p360-app. Isto substitui o texto da 001.

## R7. Layout: árvore lateral + diagrama + painel de detalhe que abre e fecha

- **Decision**: `main` em flex com `aside.tree` (360 px, `overflow: auto`, redimensionável com
  `resize: horizontal`, que é CSS nativo), `section.graph` (`flex: 1`, `min-width: 0`) e `section.detail`
  (320 px), este último renderizado só com `@if (store.detailOpen())`. O diagrama encolhe e não fica tapado
  (FR-022). O `ResizeObserver` do R4 trata do `cy.resize()` quando o painel abre ou fecha.
- **Estado**: `detailOpen = signal(false)` no `OrgStore`. `select(id)` passa-o a `true`, o novo
  `closeDetail()` passa-o a `false`, e `load()` fecha-o. Fechar não mexe em `selectedId` (FR-027).
- **Alternatives**: o `mat-sidenav` (overlay ou push) traz mais API e estilos para o que é só um `@if`. Um
  painel em overlay tapava o nó selecionado no diagrama.

## R8. Conteúdo do painel e campo `info`

- **Decision**: `OrgNode.info?: Record<string, string>`. A `validateOrg` (001) passa a rejeitar um `info` que
  não seja objeto ou que tenha valores não-texto, com a mensagem do contrato
  ([contracts/org-json-info.md](contracts/org-json-info.md)). O painel mostra os pares com
  `Object.entries(info)`, que segue a ordem do ficheiro para chaves não numéricas. Os valores são
  interpolados como texto (`{{ }}`), nunca como HTML.
- **Total da equipa**: `countBelow(node)` é uma função pura recursiva em `org.ts`, com teste. É O(sub-árvore)
  por cada seleção, o que não pesa.
- **Subordinados diretos**: são botões que chamam `store.select(child.id)`, tal como o chefe direto.
- **Pesquisa**: o `info` fica de fora (spec, Assumptions). O `matchInfo` não muda.
- **Alternatives**: campos fixos (email, telefone), rejeitados na clarificação (opção B).

## Desvios durante a implementação

- **R1 substituído**: `breadthfirst` intercalava subárvores (ex.: Carla Sousa aparecia sob o grupo de Marta Reis). Passou a usar-se `treePositions` (função pura em `org.ts`, testada) com o layout `preset`: as folhas ocupam colunas seguidas e cada chefe fica centrado sobre os filhos.
- **Cytoscape carregado sob pedido** (`await import('cytoscape')`), num chunk próprio, para cumprir o orçamento do bundle inicial (agora 317 kB).
- **Centrar a seleção no frame seguinte** (`requestAnimationFrame` → `cy.resize()` → animar), porque o painel de detalhe abre no mesmo ciclo e encolhe o canvas.
- **Clientes no painel com `track $index`**, porque podem repetir-se nomes (aviso NG0956).
- **Árvore**: o nome não encolhe; o cargo e o cliente encontrado truncam com reticências.
- **Limite conhecido**: numa organização larga em que os chefes só têm folhas (30 × 16), as folhas ficam todas numa linha e o "Enquadrar" mostra uma faixa fina. Melhoria possível: empilhar na vertical as folhas de um mesmo chefe.

## Revisão do aspeto das caixas (2026-12-04, pedido do utilizador)

- **Problema**: o nome não se destacava do cargo, porque um label de canvas do Cytoscape só tem um estilo.
- **Decisão**: o interior de cada caixa é uma imagem SVG gerada por `nodeCard` (`src/app/node-card.ts`):
  - um círculo com as iniciais na cor de destaque;
  - o nome a 13 px semibold e escuro;
  - o cargo a 11 px, cinzento, em até 2 linhas com "…".

  A caixa passa a 220×64 e o espaçamento horizontal do layout passa a 250. O texto é escapado (XML) antes de
  entrar no SVG.

- **Alternativas**: um plugin de labels HTML (mais uma dependência, contra o princípio V); duas linhas com o mesmo
  estilo (o problema original).
- **Limite**: as larguras são estimadas pelo número de caracteres (comentário `ponytail:` em `node-card.ts`).

## Vista "Empilhar subordinados" (FR-030, 2026-12-04)

- **Layout**: `treePositions(root, dx, dy, stack)`. Quando todos os subordinados de um chefe não têm equipa
  (`stacksChildren`), ficam numa coluna desviada 130 px para a direita, um a cada 80 px. O grupo ocupa uma coluna
  de 380 px em vez de uma por pessoa: 30 chefes × 16 pessoas passam de 480 colunas a 30.
- **Linhas**: cada linha é um L que desce pelo lado esquerdo do chefe e entra pela esquerda da pessoa. As linhas
  `taxi` ignoram pontos de saída fixos, por isso cada uma usa `segments`, com um canto calculado no componente
  (`layoutStacked`).
- **Preferência**: fica em `localStorage['orgchart.stack']`. Mudar de vista refaz o layout e volta a enquadrar,
  mantendo a seleção.
- **Zoom mínimo**: passou de 0.1 para 0.02. Com 0.1, o "Enquadrar" (FR-014) não conseguia mostrar organizações
  muito largas.
