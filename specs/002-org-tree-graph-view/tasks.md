---
description: 'Task list for 002-org-tree-graph-view'
---

# Tasks: Visualização da árvore (estilo p360) e diagrama do organograma

**Input**: Design documents from `/specs/002-org-tree-graph-view/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/org-json-info.md, quickstart.md

**Tests**: São obrigatórios só para a lógica pura (constituição, princípio VI). O diagrama valida-se no quickstart (research R5).

**Organization**: Uma fase por user story da spec. O painel de detalhe que abre e fecha e o `info` (clarificações) estão na US3, porque é a seleção que abre o painel.

## Format: `[ID] [P?] [Story] Description`

- Caminhos relativos à raiz do repositório. Os testes correm a partir de `C:\repos\Organograma-app`

---

## Phase 1: Setup

- [X] T001 Em src/app/app.html e src/app/app.css, montar o layout segundo a research R7: `aside.tree` (360px, `overflow:auto`, `resize: horizontal`, `min-width: 200px`), `section.graph` (`flex:1; min-width:0; position:relative`) e o lugar para `section.detail` (320px, `border-left`). Por agora mantém-se `<app-detail-panel>` sempre visível; o T019 passa-o a `@if`

---

## Phase 2: Foundational

- [X] T002 [P] Em src/app/org.spec.ts, acrescentar testes de `toElements` (9 nós e 8 arestas no exemplo, aresta `ceo->cco`, label de `am1` = `"Sofia Matos\nAccount Manager"`) e de `idsOf(filterTree([SAMPLE],'umbrella'))` = `{ceo,cco,am2,am3}` (quickstart, "Testes automáticos")
- [X] T003 Em src/app/org.ts, implementar `toElements(root)`, que devolve elementos do Cytoscape (`{ data: {id, label} }` por nó e `{ data: {id:'p->c', source:p, target:c} }` por aresta; data-model.md, GraphElements, sem clientes no label, FR-010), e `idsOf(nodes): Set<string>` (todos os ids de uma floresta). Importar só tipos de `cytoscape` (`import type`), para `org.ts` continuar puro

**Checkpoint**: `npm test` passa

---

## Phase 3: User Story 1 - Árvore com o aspeto da do p360-app (Priority: P1) 🎯 MVP

**Goal**: A árvore lateral com o mesmo aspeto e comportamento visual da árvore do p360-app.

**Independent Test**: quickstart G10 e G11.

- [X] T004 [US1] Em src/app/org-tree.ts, aplicar o estilo p360 (research R6):
  - `mat-tree-node` com `height: 30px` fixo (`min-height` e `height`), `font-size: 16px`, `white-space: nowrap`;
  - `.content` com `min-width:0`, e `.name`/`.role` com `overflow:hidden; text-overflow: ellipsis`;
  - botão da seta e espaçador com 30×30;
  - hover a `rgba(0,0,0,.04)` e seleção a `rgba(0,0,0,.08)` com `inset 3px 0 0 #0096ad` (já existe; confirmar);
  - fundo do `mat-tree` transparente.

  Cumpre FR-001, FR-002, FR-003, FR-004, FR-005 e FR-006.

- [X] T005 [US1] Em src/app/org-tree.ts, acrescentar o painel flutuante (FR-007, research R6):
  - signal `hovered = signal<{node: OrgNode; x: number; y: number} | null>(null)`, atualizado em `mouseenter`/`focusin` do ícone e do nome (com o rect do elemento: x = right + 12, y = centro) e limpo em `mouseleave`/`focusout`;
  - um só `<div role="tooltip" id="tree-node-tooltip" class="node-info-panel">`, `position: fixed`, com Nome, Cargo e Clientes (ou "Sem clientes"), e `aria-describedby` no elemento com foco;
  - se `y + altura > innerHeight`, o painel sobe (clamp com `Math.min`);
  - estilos copiados de `.node-info-panel` do p360-app (`p360-app/src/app/tree/tree.scss`).
- [X] T006 [US1] Em src/app/org-tree.ts, trocar o texto do estado vazio sem query para "Sem dados disponíveis" (FR-008). O teclado (FR-009) já vem do `mat-tree`: confirmar que as setas e o Enter funcionam no G11

**Checkpoint**: G10 e G11 passam. A árvore parece a do p360-app.

---

## Phase 4: User Story 2 - Ver o organograma em diagrama (Priority: P1)

**Goal**: Diagrama Cytoscape só de leitura, com a raiz no topo, zoom, pan e "Enquadrar".

**Independent Test**: quickstart G1, G2, G3, G12 e G13.

- [X] T007 [US2] Criar src/app/org-graph.ts (standalone, template inline): `<div #cy class="cy">` a ocupar a `section.graph` e um botão `mat-stroked-button` "Enquadrar" (ícone `fit_screen`) em `position:absolute` no canto superior direito, que chama `cy.fit(undefined, 30)` (FR-014). Criar o `cytoscape({ container, autoungrabify: true, autounselectify: true, boxSelectionEnabled: false, minZoom: 0.1, maxZoom: 3, style })` só no primeiro `root` não nulo (research R2, R5), e `cy.destroy()` com `DestroyRef`
- [X] T008 [US2] No mesmo ficheiro, definir o stylesheet:
  - nós `round-rectangle` 180×56, fundo `#fff`, borda 1px `#c4c4c4`, `label: data(label)`, `text-wrap: wrap`, `text-max-width: 168px`, `text-valign/halign: center`, `font-size: 12px` (FR-010);
  - arestas `curve-style: taxi`, `taxi-direction: downward`, cor `#b0b0b0`, sem seta.

  Mais as classes de data-model.md: `.selected` (borda 3px `#0096ad`), `.path` (borda/linha `#0096ad`, 2px) e `.faded` (`opacity: 0.2`).

- [X] T009 [US2] Em src/app/org-graph.ts, fazer um `effect` sobre `store.root()`: `cy.elements().remove()`, `cy.add(toElements(root))`, depois `cy.layout({ name:'breadthfirst', roots:[root.id], directed:true, spacingFactor:1.2, avoidOverlap:true, fit:true, padding:30 }).run()` (FR-011, FR-012, FR-016; research R1). Sem posições guardadas
- [X] T010 [US2] Em src/app/org-graph.ts, acrescentar um `ResizeObserver` no contentor que chama `cy.resize()`, desligado no destroy (FR-026, research R4)
- [X] T011 [US2] Em src/app/app.html, pôr `<app-org-graph />` dentro de `section.graph`

**Checkpoint**: G1, G2, G3 e G12 passam. O G13 decide se o R1 fica.

---

## Phase 5: User Story 3 - Seleção sincronizada e painel de detalhe (Priority: P2)

**Goal**: Uma só seleção em todas as vistas. Selecionar abre o painel de detalhe, com subordinados, total e `info`. ✕ fecha o painel sem perder a seleção.

**Independent Test**: quickstart G4, G5, G6, G7, G8, G9 e G14.

### Tests for User Story 3

- [X] T012 [P] [US3] Em src/app/org.spec.ts, testar:
  - `countBelow` (ceo=8, am2=1, dev1=0);
  - o `info` em `parseOrg`, que aceita `{"Email":"x"}` e `{}` e rejeita `[]`, `null` e `{"Idade":3}` com `Nó "<id>": "info" tem de ter só valores de texto.` (contracts/org-json-info.md).

### Implementation for User Story 3

- [X] T013 [US3] Em src/app/org.ts, acrescentar `info?: Record<string, string>` a `OrgNode` (data-model.md, `OrgNode.info`). No `parseOrg`, validar o `info` (objeto não-lista, não-null, todos os valores `string`) com a mensagem do contrato, e acrescentar `countBelow(node): number` (data-model.md, "Derivados para o painel")
- [X] T014 [P] [US3] Acrescentar a linha do erro de `info` (e o campo `info?` na interface) a specs/001-org-tree-search/contracts/org-json.md, com uma ligação para specs/002-org-tree-graph-view/contracts/org-json-info.md
- [X] T015 [US3] Em src/app/org.store.ts, acrescentar `detailOpen = signal(false)` (data-model.md, `OrgStore.detailOpen`): `select()` passa-o a `true` quando o id é válido, o novo `closeDetail()` passa-o a `false` sem mexer em `selectedId`, e `load()` com sucesso passa-o a `false` (FR-027)
- [X] T016 [US3] Em src/app/org-graph.ts:
  - `cy.on('tap','node', e => store.select(e.target.id()))`; um tap no fundo não faz nada (FR-019, FR-020);
  - `effect` sobre `selectedId`: `cy.elements().removeClass('selected path')`, e se houver nó, `addClass('selected')`, `node.predecessors().addClass('path')` e `cy.animate({ center: { eles: node } }, { duration: 300 })` (FR-018);
  - correr este effect também depois do layout do T009, para o caso de já haver seleção.
- [X] T017 [US3] Em src/app/org-graph.ts, `effect` sobre `store.filtered()` e `store.query()`: sem query, `removeClass('faded')`; com query, `ids = idsOf(filtered)`, e os nós fora de `ids` levam `faded`, tal como as arestas cujo `source` ou `target` está fora (FR-021)
- [X] T018 [US3] Em src/app/detail-panel.ts:
  - botão ✕ (`mat-icon-button`, `aria-label="Fechar detalhe"`) que chama `store.closeDetail()`;
  - secção "Subordinados diretos" como lista de botões que chamam `store.select(c.id)`, ou "Nenhum";
  - "Total na equipa: N" com `countBelow`;
  - secção "Informação" com os pares de `Object.entries(n.info ?? {})` num `<dl>`, escondida se estiver vazia (FR-028, FR-029). Interpolação de texto apenas.
- [X] T019 [US3] Em src/app/app.html, renderizar `section.detail` com `<app-detail-panel>` só `@if (store.detailOpen())`. Em src/app/app.ts, expor `store` (já exposto). Confirmar que o diagrama encolhe e não fica tapado (FR-022)

**Checkpoint**: G4–G9 e G14 passam.

---

## Phase 6: User Story 4 - Breadcrumb com o aspeto do p360-app (Priority: P3)

**Goal**: Itens do breadcrumb com um ícone pequeno, texto cortado com reticências e o nome completo ao passar o rato.

**Independent Test**: spec US4 (selecionar Carla Sousa e ver 4 botões com ícone).

- [X] T020 [US4] Em src/app/breadcrumb.ts, importar `MatIconModule` e pôr em cada botão um `<mat-icon>` de 16px (`groups` se tiver filhos, `person` se não tiver; FR-024) antes do texto. Manter `max-width: 240px` com reticências e `title` com o texto completo (FR-025)

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T021 [P] Correr `npx prettier --write src specs/001-org-tree-search/contracts` e depois `npm test -- --watch=false` (a partir de `C:\`) e `npx ng build`, todos sem erros
- [X] T022 Percorrer G1–G14 de specs/002-org-tree-graph-view/quickstart.md no `npm start` e corrigir os desvios. Registar no research.md os desvios ao plan e o resultado do G13 (breadthfirst chega ou não)
- [X] T023 [P] Medir o SC-002 com uma organização gerada de 500 pessoas: o diagrama tem de ficar visível e enquadrado em < 2 s depois de carregar

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002–T003)** → stories
- **US1** (só `org-tree.ts`) e **US2** (`org-graph.ts`) são independentes e podem correr em paralelo depois da fase 2
- **US3** depende da US2 (os effects de seleção e de pesquisa vivem em `org-graph.ts`). T012–T015 podem começar logo depois da fase 2
- **US4** é independente (só `breadcrumb.ts`)
- **Polish** depois de tudo

### Parallel Opportunities

- T002 em paralelo com T001
- US1 (T004–T006), US2 (T007–T011) e US4 (T020) em paralelo, porque usam ficheiros diferentes
- Na US3: T012 e T014 em paralelo. T013 → T015 → T016–T019

## Parallel Example: depois da fase 2

```text
Task: "T004–T006 estilo p360 e painel flutuante em src/app/org-tree.ts"
Task: "T007–T011 diagrama em src/app/org-graph.ts"
Task: "T020 ícones no breadcrumb em src/app/breadcrumb.ts"
```

## Implementation Strategy

1. **MVP**: Setup, fase 2, US1 e US2. A árvore fica com o aspeto do p360-app e o diagrama já aparece. Validar G1–G3, G10–G13
2. **US3**: sincronização e painel de detalhe que abre e fecha com `info`. Validar G4–G9 e G14
3. **US4**: acabamento do breadcrumb
4. Polish e a medição do SC-002
