# Implementation Plan: Filtros na árvore e entre organizações

**Branch**: `011-tree-filters` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/011-tree-filters/spec.md`

## Summary

- **Critérios**: um signal `filters` no `OrgStore` (`role`, `companies`, `categories`), só de sessão. Substitui o
  `categoryFilter` da feature 007 (FR-011). Um `computed` `activeFilters` deixa cair valores que já não existem
  (empresa removida, categoria editada), por isso nunca há um filtro "fantasma" (research R4).
- **Árvore e diagrama**: com filtros ativos, `filtered` usa uma função pura nova, `prune`, que guarda só quem
  corresponde e os antecessores, sem os subordinados (FR-004). O diagrama esbate o resto com a classe `faded` que a
  pesquisa já usa (FR-003). Sem filtros, tudo fica como hoje.
- **Conjunto filtrado**: uma função pura `filterPeople(companies, filters, query)` devolve todas as pessoas que
  correspondem, em todas as empresas, com empresa e categoria. É o `computed` `people` do store: alimenta a vista
  "Lista" e a secção "Noutras empresas", e é o que a exportação usará (FR-008). Substitui `otherMatches` (R2).
- **Vista "Lista"**: um componente novo, `people-list.ts`, com uma tabela simples. Um signal `view`
  (`'graph' | 'list'`) escolhe entre ele e o diagrama. Escolher uma linha usa `openResult` (feature 010) e volta ao
  diagrama (FR-006).
- **Controlos**: uma barra de filtros por baixo do cabeçalho: Cargo (texto), Organização e Categoria (listas de
  escolha nativas, `<details>` com caixas de verificação, R5), "Limpar filtros" e o interruptor "Diagrama / Lista".
  O `<select>` de categoria do cabeçalho sai.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2

**Primary Dependencies**: nenhuma nova.

**Storage**: nenhum. Os filtros e a vista são só de sessão (FR-012).

**Testing**: Vitest. `prune` em `org.spec.ts`; `filterPeople`, `companyPasses` e `pruneFilters` em
`companies.spec.ts`; `filtered`, `people`, limpar e trocar de empresa em `org.store.spec.ts`. Smoke test da lista.

**Target Platform**: browsers evergreen de desktop

**Project Type**: SPA frontend-only

**Performance Goals**: SC-001, 10 empresas × 300 pessoas: `filterPeople` percorre 3000 nós com testes de texto,
bem abaixo de 1 s. A tabela desenha até 3000 linhas sem virtualização (R6).

**Constraints**: os ids podem repetir-se entre empresas (004 FR-008): uma linha é sempre o par empresa + id.

**Scale/Scope**: um ficheiro novo (`people-list.ts`). Alterações em `org.ts`, `companies.ts`, `org.store.ts`,
`org-tree.ts`, `org-graph.ts`, `app.html`/`app.ts` e nos testes.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Princípio                             | Verificação                                                                          | Estado |
| ------------------------------------- | ------------------------------------------------------------------------------------ | ------ |
| I. Angular moderno sem NgRx           | signals e `computed` no `OrgStore`; componente standalone                            | ✅     |
| II. Frontend-only, persistência local | nada é guardado; nada sai do browser                                                 | ✅     |
| III. Fonte única                      | tudo deriva da vista editada (`applyEdits`); os filtros não mudam dados (FR-013)     | ✅     |
| IV. Grafo só de leitura               | o diagrama só esbate e centra                                                        | ✅     |
| V. Dependências justificadas          | nenhuma nova; listas de escolha nativas                                              | ✅     |
| VI. Testes na lógica pura             | `prune`, `filterPeople`, `companyPasses`, `pruneFilters`; store; smoke test da lista | ✅     |
| VII. Spec e plan antes de código      | este plan aguarda aprovação                                                          | ✅     |
| Restrição: Tailwind                   | barra e tabela com utilities; ver nota Material em R5                                | ✅     |

**Pós-design**: o mesmo resultado.

## Project Structure

### Documentation (this feature)

```text
specs/011-tree-filters/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md             # /speckit-tasks
```

Não há `contracts/`: o ficheiro, o formato guardado e o `localStorage` não mudam.

### Source Code (repository root)

```text
src/app/
├── org.ts            # prune (pura): quem corresponde + antecessores
├── companies.ts      # Filters, companyPasses, pruneFilters, filterPeople (puras); sai otherMatches e filterGroups
├── org.store.ts      # filters, activeFilters, filtersActive, people, view; filtered usa prune; sai categoryFilter
├── org-tree.ts       # "Noutras empresas" a partir de people; mensagem "Nenhuma pessoa corresponde aos filtros"
├── org-graph.ts      # esbate também com filtros ativos
├── people-list.ts    # NOVO: vista "Lista"
├── app.html / app.ts # barra de filtros + interruptor; sai o <select> de categoria; lista ou diagrama
└── *.spec.ts
```

**Structure Decision**: a lógica de critérios fica em `companies.ts`, ao lado de `categoryOf` e `groupByCategory`,
porque mistura pessoa, empresa e categoria. `prune` fica em `org.ts`, junto a `filterTree`. A barra de filtros fica
em `app.html`, como o resto do cabeçalho; só a lista ganha componente, porque substitui o diagrama.

## Complexity Tracking

Nenhuma violação a justificar.
