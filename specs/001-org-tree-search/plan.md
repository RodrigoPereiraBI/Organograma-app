# Implementation Plan: Organograma em lista com pesquisa

**Branch**: `001-org-tree-search` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-org-tree-search/spec.md`

## Summary

Carregar e validar o JSON da organização (ficheiro, colar ou exemplo), construir um índice `byId`/`parentOf`, e mostrar
a estrutura numa `mat-tree` com pesquisa por nome, cargo e cliente. A pesquisa mantém os antecessores e a sub-árvore dos
nós encontrados. Há ainda um breadcrumb clicável e um painel de detalhe. O estado vive num único service com signals. A
lógica pura (validação, índice, `path`, filtro, `matchInfo`, `highlight`) fica num só módulo testado com Vitest.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2 (standalone, signals, zoneless)

**Primary Dependencies**: Angular Material e CDK 21.2 (`mat-tree`, `mat-icon`, form field, button). Nenhuma nova.

**Storage**: N/A. Fica tudo em memória e perde-se ao recarregar a página.

**Testing**: Vitest 4 (via `ng test`).

**Target Platform**: browsers evergreen de desktop.

**Project Type**: SPA frontend-only.

**Performance Goals**: pesquisa < 0,5 s e carregamento < 1 s, ambos para 500 pessoas (SC-002, SC-003).

**Constraints**: sem backend, sem NgRx e sem dependências novas. Um JSON inválido nunca substitui a árvore.

**Scale/Scope**: até ~2000 pessoas sem virtual scroll. 4 componentes pequenos e um service.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Verificação | Estado |
|---|---|---|
| I. Angular moderno sem NgRx | standalone, signals, zoneless; o estado está em `OrgStore` | ✅ |
| II. Frontend-only | ficheiro, colar e `fetch` do exemplo estático. Sem backend nem persistência | ✅ |
| III. JSON como fonte única | `root`, e o resto é `computed`. Seleção = um `selectedId`. Um carregamento inválido não altera `root` | ✅ |
| IV. Grafo só de leitura | N/A (feature 002) | — |
| V. Dependências justificadas | nenhuma dependência nova (só a fonte de ícones, ver research R6) | ✅ |
| VI. Testes na lógica pura | `org.spec.ts` cobre a validação, o índice, `path`, o filtro e o match | ✅ |
| VII. Spec e plan antes de código | spec 001 escrita; o plan aguarda aprovação | ✅ |
| Prettier | `.prettierrc` do repo | ✅ |
| Sem FlatTreeControl/MatTreeFlattener | `childrenAccessor` + `expansionKey` (research R1) | ✅ |

**Pós-design (Phase 1)**: continua tudo ✅. Não houve violações, por isso a secção Complexity Tracking fica vazia.

## Project Structure

### Documentation (this feature)

```text
specs/001-org-tree-search/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/org-json.md
└── tasks.md              # /speckit-tasks
```

### Source Code (repository root)

```text
public/examples/sample-org.json     # exemplo do handoff §3
src/
├── index.html                      # + link da fonte Material Symbols
├── styles.css                      # reset mínimo e layout global
└── app/
    ├── org.ts                      # OrgNode, parseOrg, buildIndex, path, filterTree, matchInfo, highlight (puro)
    ├── org.spec.ts                 # Vitest da lógica pura
    ├── org.store.ts                # OrgStore: signals root/selectedId/query/error + computed index/filtered
    ├── json-loader.ts              # ficheiro, textarea + "Carregar", "Carregar exemplo", mensagem de erro
    ├── org-tree.ts                 # mat-tree, linha (ícone, nome, cargo, badge, "cliente: X", destaque), expansão
    ├── breadcrumb.ts               # path(selectedId) como botões separados por ›
    ├── detail-panel.ts             # nome, cargo, clientes, chefe (clicável), nº de subordinados diretos
    ├── app.ts / app.html / app.css # header (loader + pesquisa com debounce), breadcrumb, tree | detalhe
    └── app.spec.ts                 # smoke test (já existe; ajustar)
angular.json                        # styles: + @angular/material/prebuilt-themes/azure-blue.css
```

**Structure Decision**: um só projeto Angular, com ficheiros planos em `src/app/` e sem pastas por camada, porque são 7
ficheiros. Os componentes pequenos usam template inline. A lógica pura fica concentrada em `org.ts`, para ser testável
sem TestBed. A feature 002 acrescenta `org-graph.ts` e a coluna central sem mexer nestes ficheiros, exceto o layout de
`app`.

### Notas de design

- **Expansão** (`org-tree.ts`), através de um `effect` sobre `filtered`/`query`/`selectedId`, executado em
  `afterNextRender`:
  - com query: `tree.expandAll()`;
  - sem query, depois de um carregamento ou ao limpar a pesquisa: `collapseAll()`, `expand(root)` e `expand` de cada
    antecessor da seleção;
  - quando a seleção muda (breadcrumb ou painel): `expand` dos antecessores. As outras expansões mantêm-se.
- **Debounce**: no input de pesquisa do `app`, com `setTimeout` de 250 ms e depois `store.setQuery`.
- **Destaque**: `highlight()` devolve segmentos, que se renderizam com `<mark>`. Nunca `innerHTML`.
- **Seleção**: um clique no corpo da linha chama `store.select(id)`, e a seta (`matTreeNodeToggle`) só abre ou fecha
  (FR-010).

## Complexity Tracking

Sem violações.
