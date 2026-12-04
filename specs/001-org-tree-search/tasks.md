---

description: "Task list for 001-org-tree-search"
---

# Tasks: Organograma em lista com pesquisa

**Input**: Design documents from `/specs/001-org-tree-search/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/org-json.md, quickstart.md

**Tests**: São obrigatórios para a lógica pura (constituição, princípio VI; handoff §4.3). Os componentes têm só o smoke test.

**Organization**: As tasks estão agrupadas por user story, para cada uma poder ser implementada e testada isoladamente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode correr em paralelo (ficheiros diferentes, sem dependências)
- **[Story]**: User story da task (US1, US2, US3)
- Todos os caminhos são relativos à raiz do repositório. Os testes correm a partir de `C:\repos\Organograma-app` (ver README)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Material, tema, ícones e dados de exemplo

- [X] T001 [P] Adicionar `@angular/material/prebuilt-themes/azure-blue.css` a `projects.orgchart.architect.build.options.styles` e a `…test.options.styles` (se existir) em angular.json (research R6)
- [X] T002 [P] Adicionar o `<link>` da fonte Material Symbols Outlined e o `<link>` da Roboto ao `<head>` de src/index.html (research R6)
- [X] T003 [P] Criar public/examples/sample-org.json com o JSON de exemplo de docs/handoff.md §3, sem alterações
- [X] T004 [P] Substituir o conteúdo de src/app/app.html pelo esqueleto do layout (header, breadcrumb, `<main>` com coluna da tree e coluna do detalhe) e pôr em src/styles.css o reset mínimo (`html, body { height: 100%; margin: 0; font-family: Roboto, sans-serif }`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tipos, índice e store que todas as stories usam

**⚠️ CRITICAL**: Nenhuma user story começa antes desta fase estar concluída

- [X] T005 Criar src/app/org.ts com a interface `OrgNode` (data-model.md: `OrgNode.id`, `OrgNode.name`, `OrgNode.role`, `OrgNode.clients`, `OrgNode.children`), a interface `OrgIndex` e `buildIndex(root): OrgIndex`, que preenche `OrgIndex.byId` e `OrgIndex.parentOf` (data-model.md) numa só travessia. Juntar `path(index, id): OrgNode[]`, que vai da raiz ao `id`, e `childrenOf(n) => n.children ?? []`
- [X] T006 Criar src/app/org.store.ts: `OrgStore` (`providedIn: 'root'`) com os signals `root`, `selectedId`, `query` e `error` e o computed `index` (data-model.md, "Estado da aplicação"). Juntar `select(id)`, que só aceita ids presentes em `index().byId`, e o computed `selectedPath = path(index, selectedId)` (`[]` sem seleção)
- [X] T007 [P] Criar src/app/org.spec.ts com testes Vitest para `buildIndex` e `path` sobre o exemplo (inline no teste): `path(idx,'am3')` devolve `ceo,cco,am2,am3`, `path(idx,'ceo')` devolve `[ceo]`, e `parentOf` não tem `ceo`

**Checkpoint**: `npm test` passa e as stories podem começar

---

## Phase 3: User Story 1 - Carregar a estrutura da empresa (Priority: P1) 🎯 MVP

**Goal**: Carregar por ficheiro, colando o texto, ou com o exemplo, com validação. Um carregamento inválido não altera a árvore.

**Independent Test**: Quickstart Q1, Q2 e Q9. "Carregar exemplo" mostra a raiz aberta. Colar `[1,2]` mostra um erro e a árvore anterior fica.

### Tests for User Story 1

- [X] T008 [P] [US1] Acrescentar testes de `parseOrg` em src/app/org.spec.ts: aceita o exemplo, e rejeita cada linha da tabela de erros de specs/001-org-tree-search/contracts/org-json.md, verificando o texto da mensagem (JSON inválido, array no topo, `id` em falta, `id` duplicado, `name` numérico, `clients` com número, `children` não-array)

### Implementation for User Story 1

- [X] T009 [US1] Implementar `parseOrg(text): OrgNode` em src/app/org.ts, segundo contracts/org-json.md. Valida `OrgNode.id` (texto não vazio, único, com um `Set`), `OrgNode.name`, `OrgNode.role`, `OrgNode.clients` e `OrgNode.children` (data-model.md) numa travessia recursiva. Lança `Error` com a mensagem do contrato. `<caminho>` usa índices (`raiz › 1 › 0`)
- [X] T010 [US1] Acrescentar `load(text)` ao `OrgStore` em src/app/org.store.ts. No sucesso: `root` passa ao novo, `selectedId` fica `null`, `query` fica `''` e `error` fica `null`. Na falha, só muda `error` (data-model.md, "Transições"; spec FR-005, FR-006)
- [X] T011 [P] [US1] Criar src/app/json-loader.ts (standalone, template inline): `<input type="file" accept=".json">` que lê com `await file.text()`, textarea com botão "Carregar", botão "Carregar exemplo" (`fetch('examples/sample-org.json')`) e a mensagem `store.error()` em vermelho. Tudo passa por `store.load` (research R5)
- [X] T012 [P] [US1] Criar src/app/org-tree.ts (standalone, template inline): `mat-tree` com `[dataSource]="store.filtered()"`, `[childrenAccessor]="childrenOf"`, `[expansionKey]="n => n.id"`. Cada linha `mat-tree-node` com `matTreeNodePadding`, um botão `matTreeNodeToggle` (`chevron_right`/`expand_more`) só quando há filhos (as folhas ficam com um espaço igual), ícone (`groups` com filhos, `person` sem filhos), nome, cargo esbatido e badge com `clients.length` quando > 0 (FR-007, FR-008). Clicar no corpo da linha chama `store.select(id)` e aplica a classe `.selected` (FR-010)
- [X] T013 [US1] Acrescentar o computed `filtered` ao `OrgStore` em src/app/org.store.ts, por agora `root ? [root] : []`. A US2 junta o filtro. Em src/app/org-tree.ts, depois de cada carregamento (`afterNextRender` num `effect` sobre `root`), fazer `collapseAll()` e `expand(root)` (FR-009). Mostrar "Carregue um ficheiro para começar" quando `filtered()` está vazio sem query
- [X] T014 [US1] Ligar `<app-json-loader>` e `<app-org-tree>` em src/app/app.ts e src/app/app.html. Em src/app/app.css: header em cima, tree com `overflow:auto` à esquerda (flex 1), coluna de detalhe à direita (320px) e altura a 100vh
- [X] T015 [US1] Atualizar src/app/app.spec.ts para um smoke test que cria o `App` e encontra o botão "Carregar exemplo"

**Checkpoint**: Q1, Q2 e Q9 passam. O MVP já serve para ver uma organização.

---

## Phase 4: User Story 2 - Pesquisar pessoas e clientes com contexto (Priority: P1)

**Goal**: Pesquisa com debounce em nome, cargo e clientes. O resultado mantém os antecessores e a sub-árvore, com destaque do texto e "cliente: X".

**Independent Test**: Quickstart Q3, Q4, Q5 e Q8. "umbrella" mostra só a cadeia até Carla Sousa, toda aberta.

### Tests for User Story 2

- [X] T016 [P] [US2] Acrescentar testes em src/app/org.spec.ts:
  - `filterTree`: "umbrella" dá `ceo→cco→am2→am3` sem `cto`; "marta" mantém `eng1` com `dev1` e `dev2`; "zzz" dá `[]`; "ACME" e "acme" dão o mesmo resultado;
  - `matchInfo`: em `am1` com "glo" dá `{name:false, role:false, clients:['Globex']}`;
  - `highlight('Umbrella','umb')` dá `[{text:'Umb',hit:true},{text:'rella',hit:false}]`.

### Implementation for User Story 2

- [X] T017 [US2] Implementar em src/app/org.ts:
  - `matchInfo(node, q): MatchInfo` (data-model.md: `MatchInfo.name`, `MatchInfo.role`, `MatchInfo.clients`), sem distinguir maiúsculas de minúsculas;
  - `filterTree(nodes, q, ancestorMatched=false)`, segundo docs/handoff.md §4.3;
  - `highlight(text, q): {text:string, hit:boolean}[]`, que devolve todas as ocorrências e não usa HTML.
- [X] T018 [US2] Em src/app/org.store.ts, acrescentar `setQuery(q)`, que guarda `q.trim()` em `OrgStore.query` (data-model.md). O `filtered` passa a `query ? filterTree([root], query) : [root]`
- [X] T019 [US2] Em src/app/app.ts e src/app/app.html, pôr no header um campo de pesquisa (`mat-form-field` com `input` e ícone `search`) com debounce de 250 ms (`setTimeout`/`clearTimeout`), que chama `store.setQuery` (FR-015). Limpar o input quando `store.root` muda
- [X] T020 [US2] Em src/app/org-tree.ts:
  - destacar o termo no nome e no cargo com `highlight()` e `<mark>`, e mostrar "cliente: X" por cada cliente de `matchInfo().clients`, também destacado (FR-016);
  - quando há query, usar `tree.expandAll()` (em `afterNextRender`, ver research R1) (FR-014);
  - quando a query fica vazia, usar `collapseAll()`, `expand(root)` e expandir os antecessores da seleção (FR-018);
  - mostrar "Sem resultados" quando há query e `filtered()` está vazio (FR-017).

**Checkpoint**: Q3, Q4, Q5 e Q8 passam. Ver também SC-001.

---

## Phase 5: User Story 3 - Navegar a hierarquia e ver o detalhe (Priority: P2)

**Goal**: Breadcrumb clicável e painel de detalhe, com a seleção partilhada.

**Independent Test**: Quickstart Q6 e Q7. Selecionar Carla Sousa e clicar em "Pedro Neves (CCO)" no breadcrumb.

### Implementation for User Story 3

- [X] T021 [P] [US3] Criar src/app/breadcrumb.ts (standalone, template inline):
  - um `<nav aria-label="Caminho">` com um botão `Nome (Cargo)` por cada nó de `store.selectedPath()`, separados por `›`, em que clicar chama `store.select(id)` (FR-019, FR-020);
  - sem seleção, mostra "Nenhuma pessoa selecionada" (FR-021).
- [X] T022 [P] [US3] Criar src/app/detail-panel.ts (standalone, template inline). Mostra o nome, o cargo, a lista de clientes (ou "Sem clientes"), o chefe direto (`index.parentOf`) como botão que chama `store.select`, ou "—" na raiz, e o número de subordinados diretos (`children?.length ?? 0`) (FR-022, FR-023). Sem seleção, fica com um texto neutro
- [X] T023 [US3] Em src/app/org-tree.ts, quando `selectedId` muda, expandir os antecessores (`path` sem o último), mantendo as outras expansões. Depois, fazer `scrollIntoView({block:'nearest'})` à linha selecionada (FR-020)
- [X] T024 [US3] Ligar `<app-breadcrumb>` por baixo do header e `<app-detail-panel>` na coluna da direita, em src/app/app.html

**Checkpoint**: Q6 e Q7 passam. As três stories funcionam juntas.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T025 [P] Correr `npx prettier --write src` e confirmar que não há diffs pendentes
- [X] T026 Correr `npm test -- --watch=false` (a partir de `C:\`) e `npx ng build`, ambos sem erros
- [X] T027 Percorrer os cenários Q1–Q9 de specs/001-org-tree-search/quickstart.md no `npm start` e corrigir os desvios
- [X] T028 [P] Validar o SC-002: gerar um JSON de 500 pessoas num script descartável fora do repo, carregar e pesquisar, e confirmar que demora < 0,5 s

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: não depende de nada. T001–T004 são todas [P]
- **Foundational (Phase 2)**: depende da fase 1. Bloqueia todas as stories
- **US1 (Phase 3)**: depende da fase 2. É o MVP
- **US2 (Phase 4)**: depende da US1 (precisa da tree e do `filtered` para ter onde filtrar). T016 e T017 (lógica pura) podem começar logo depois da fase 2
- **US3 (Phase 5)**: depende da fase 2. T021 e T022 podem ser feitas em paralelo com a US1. T023 e T024 precisam da tree (T012) e do layout (T014)
- **Polish (Phase 6)**: depois de todas as stories

### Within Each User Story

- Testes da lógica pura → função pura em `org.ts` → store → componente → ligação no `app`

### Parallel Opportunities

- Fase 1: T001, T002, T003 e T004
- Fase 2: T007 em paralelo com T006
- US1: T008, T011 e T012 em paralelo (ficheiros diferentes) depois de T009/T010 estarem definidas. T011 e T012 só dependem da API do store
- US2: T016 em paralelo com T019
- US3: T021 e T022 em paralelo

---

## Parallel Example: User Story 1

```text
Task: "T008 testes de parseOrg em src/app/org.spec.ts"
Task: "T011 json-loader em src/app/json-loader.ts"
Task: "T012 org-tree em src/app/org-tree.ts"
```

## Parallel Example: User Story 3

```text
Task: "T021 breadcrumb em src/app/breadcrumb.ts"
Task: "T022 detail-panel em src/app/detail-panel.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Fase 1 e fase 2
2. Fase 3 (US1): carregar, validar e ver a árvore
3. **Parar e validar** com Q1, Q2 e Q9

### Incremental Delivery

1. MVP (US1)
2. US2, a pesquisa, que é o ponto central da aplicação. Validar com Q3–Q5 e Q8
3. US3, breadcrumb e detalhe. Validar com Q6 e Q7
4. Polish
5. A feature 002 (diagrama e aspeto p360) entra a seguir, sobre o mesmo `OrgStore`
