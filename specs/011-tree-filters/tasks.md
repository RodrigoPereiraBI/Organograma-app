---
description: 'Task list for feature 011: filtros na árvore e entre organizações'
---

# Tasks: Filtros na árvore e entre organizações

**Input**: Design documents from `/specs/011-tree-filters/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: a constituição (princípio VI) exige testes Vitest na lógica pura: `prune`, `filterPeople`,
`companyPasses`, `pruneFilters` e o store. A lista tem um smoke test.

**Organization**: a fundação cria os critérios, o conjunto filtrado e tira o filtro de categoria antigo. Depois,
cada história acrescenta a sua parte da interface.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup

Nada a fazer: não há dependências novas.

---

## Phase 2: Foundational

- [X] T001 [P] Em src/app/org.spec.ts, testes de `prune(nodes, pred)` ([research.md](research.md) R1): guarda quem
      corresponde e os antecessores; tira os subordinados que não correspondem; sem correspondências devolve `[]`.
- [X] T002 [P] Em src/app/companies.spec.ts, testes de `filtersActive`, `pruneFilters`, `companyPasses` e
      `filterPeople` conforme [data-model.md](data-model.md) `Filters.role`, `Filters.companies`,
      `Filters.categories` e `PersonRow`: cargo "contém" sem maiúsculas, pessoa sem cargo não corresponde, E entre
      critérios e OU dentro de cada um, `''` = "Sem categoria", raiz `__org__` nunca listada, edições aplicadas,
      pesquisa combinada, e sem critérios nem pesquisa devolve todas as pessoas. Remover os testes de
      `otherMatches` e `filterGroups`.
- [X] T003 Em src/app/org.ts, implementar `prune` (exportada), junto a `filterTree`.
- [X] T004 Em src/app/companies.ts, implementar `Filters`, `NO_FILTERS`, `filtersActive`, `pruneFilters`,
      `companyPasses`, `PersonRow` e `filterPeople` conforme [data-model.md](data-model.md) (Filters, PersonRow) e
      [research.md](research.md) R1/R2. Remover `otherMatches`, `OtherMatch` e `filterGroups`. `companyMatches`
      passa a receber os filtros e só devolve empresas que passam `companyPasses`.
- [X] T005 Em src/app/org.store.ts, acrescentar `filters`, `activeFilters`, `filtersActive`, `people` e `view`
      conforme [data-model.md](data-model.md) (OrgStore). Remover `categoryFilter` e `setCategoryFilter`;
      `visibleGroups` usa `activeFilters().categories` e mantém sempre a empresa aberta (R3); `openResult` deixa de
      mexer na categoria (R3); `load` repõe `filters` em `NO_FILTERS` (R4).
- [X] T006 Em src/app/org.store.spec.ts, substituir o teste de 010 "category filter reset" por: abrir um resultado
      mantém os filtros. Acrescentar: trocar de empresa mantém os filtros; `load` limpa-os; `visibleGroups` mantém
      a empresa aberta fora das categorias escolhidas; remover uma empresa tira-a de `activeFilters`.
- [X] T007 Em src/app/app.html e src/app/app.ts, tirar o `<select>` "Categoria" do cabeçalho e o `key` que só ele
      usava. Acrescentar por baixo do `<header>` uma barra de filtros vazia (`<div>` com utilities), que as
      histórias preenchem.

**Checkpoint**: testes passam; a app funciona como antes, sem o filtro de categoria no cabeçalho.

---

## Phase 3: User Story 1 - Filtrar a árvore de uma organização (Priority: P2) 🎯 MVP

**Goal**: Cargo filtra a empresa aberta: diagrama esbatido, árvore só com quem corresponde e as chefias.

**Independent Test**: [quickstart.md](quickstart.md) cenários 1–3.

- [X] T008 [US1] Em src/app/org.store.spec.ts, testes de `filtered` com filtros: só `prune` (sem equipas), empresa
      aberta que não passa → `[]`, filtros + pesquisa → só quem passa nos dois, sem filtros → igual a hoje.
- [X] T009 [US1] Em src/app/org.store.ts, `filtered` usa `prune` com filtros ativos, conforme
      [research.md](research.md) R1 e [data-model.md](data-model.md) `Filters.role`.
- [X] T010 [P] [US1] Em src/app/org-graph.ts, `applyFilter` esbate também quando `store.filtersActive()`, e o
      efeito que o chama passa a depender dele.
- [X] T011 [P] [US1] Em src/app/org-tree.ts, com filtros ativos e árvore vazia, mostrar "Nenhuma pessoa corresponde
      aos filtros".
- [X] T012 [US1] Em src/app/app.html, na barra de filtros, o campo Cargo (`<input type="search">`, rótulo "Cargo")
      ligado a `store.filters` (`role` aparado).

**Checkpoint**: US1 demonstrável.

---

## Phase 4: User Story 2 - Filtrar pessoas em todas as organizações (Priority: P2)

**Goal**: Organização e Categoria, e a vista "Lista" com o conjunto filtrado.

**Independent Test**: [quickstart.md](quickstart.md) cenários 4–7 e 10.

- [X] T013 [US2] Em src/app/org.store.spec.ts, testes de `people`: categoria + cargo em várias empresas; só
      Organização → todas as pessoas dessas empresas.
- [X] T014 [P] [US2] Em src/app/org-tree.ts, "Noutras empresas" passa a vir de `store.people()` sem a empresa
      aberta, só com pesquisa e âmbito "Todas" (primeiros 50, nota "Há mais" com 51+), conforme
      [research.md](research.md) R2. `companyHits` passa os filtros a `companyMatches`.
- [X] T015 [US2] Em src/app/app.html e src/app/app.ts, na barra: Organização e Categoria como listas de escolha nativas (`<details>` + caixas de verificação; trocado de `<mat-select multiple>` por causa do orçamento do bundle) ligadas a `store.activeFilters()` / `store.filters` ([research.md](research.md) R5,
      [data-model.md](data-model.md) `Filters.companies`, `Filters.categories`). Categoria só aparece com
      `store.hasCategories()`; "Sem categoria" (valor `''`) só se alguma empresa não tem categoria.
- [X] T016 [P] [US2] Criar src/app/people-list.ts: tabela de `store.people()` com Nome, Cargo, Organização e
      Categoria ([data-model.md](data-model.md) `PersonRow`), total "N pessoas em M organizações", mensagem
      "Nenhuma pessoa corresponde aos filtros" quando vazia. Clicar numa linha: `openResult(company, id)` e, se a
      troca aconteceu, `view.set('graph')` ([research.md](research.md) R6).
- [X] T017 [P] [US2] Criar src/app/people-list.spec.ts: smoke test que desenha uma linha e, ao clicar, abre a
      empresa e volta ao diagrama.
- [X] T018 [US2] Em src/app/app.html e src/app/app.ts, na barra, o interruptor "Diagrama / Lista"
      (`mat-button-toggle-group`) ligado a `store.view`; no `<main>`, `<app-people-list />` em vez de
      `<app-org-graph />` com `view() === 'list'`.

**Checkpoint**: US2 demonstrável.

---

## Phase 5: User Story 3 - Limpar os filtros num só clique (Priority: P3)

**Goal**: um botão repõe os critérios sem mexer na pesquisa.

**Independent Test**: [quickstart.md](quickstart.md) cenário 8.

- [X] T019 [US3] Em src/app/org.store.ts, `clearFilters()` repõe `NO_FILTERS`; teste em src/app/org.store.spec.ts
      (a pesquisa fica).
- [X] T020 [US3] Em src/app/app.html, botão "Limpar filtros" na barra, desativado com `!store.filtersActive()`.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T021 [P] Em specs/010-global-search/research.md, nota em R3: com a feature 011, `openResult` já não repõe a
      categoria (011 research R3).
- [X] T022 Prettier nos ficheiros alterados; `npx ng test --watch=false` e `npx ng build` a partir de `C:\`.
- [X] T023 Correr os 10 cenários de [quickstart.md](quickstart.md) no browser.

---

## Dependencies & Execution Order

- Fundação (T001–T007) antes das histórias. T001/T002 em paralelo; T003 depois de T001, T004 depois de T002.
- US1 → US2 → US3, por ordem: as três tocam em `org.store.ts`, `org.store.spec.ts` e `app.html`.
- Polish no fim.

## Parallel Example

```text
Fundação:  T001 (org.spec.ts) || T002 (companies.spec.ts)
US1:       T010 (org-graph.ts) || T011 (org-tree.ts), depois de T009
US2:       T014 (org-tree.ts) || T016 (people-list.ts) || T017 (people-list.spec.ts)
```

## Implementation Strategy

- **MVP**: fundação + US1 (12 tarefas): filtrar por cargo na empresa aberta.
- Depois US2 (lista e critérios de empresa/categoria) e US3 (limpar).
