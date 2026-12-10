---
description: 'Task list for feature 010: pesquisa global entre organizações'
---

# Tasks: Pesquisa global entre organizações

**Input**: Design documents from `/specs/010-global-search/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: a constituição (princípio VI) exige testes Vitest na lógica pura: `companyMatches`, `searchScope` e
`openResult`.

**Organization**: a pesquisa em todas as empresas já existe (feature 004). A fundação é a navegação no store, que
as três histórias usam. Depois, cada história acrescenta a sua parte.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup

Nada a fazer: não há dependências nem ficheiros novos.

---

## Phase 2: Foundational

- [X] T001 Em src/app/org.store.ts, acrescentar `openResult(company: string, id?: string)` conforme
      [research.md](research.md) R3: limpar o filtro de categoria se esconder `company` (`categoryFilter.set(null)`);
      `switchTo(company)`; parar se `current()` não for `company`; com `id`, `select(id)`; sem `id`, limpar a seleção
      (`selectedId`, `detailOpen`) e a pesquisa (`setQuery('')`).
- [X] T002 Em src/app/org.store.spec.ts, acrescentar testes de `openResult`: abre a empresa e seleciona o id; com o
      filtro de categoria a esconder a empresa, o filtro volta a `null`; sem `id`, não há seleção e a pesquisa fica
      vazia; com uma edição aberta e `confirm` a devolver `false`, a empresa e a seleção não mudam.

**Checkpoint**: os testes passam; a interface ainda não mudou.

---

## Phase 3: User Story 1 - Pessoa noutra organização (Priority: P2) 🎯 MVP

**Goal**: escolher um resultado de pessoa noutra empresa abre-a com a pessoa selecionada, destacada e centrada.

**Independent Test**: [quickstart.md](quickstart.md) cenários 1 a 3.

- [X] T003 [P] [US1] Em src/app/org-tree.ts, o clique num resultado de "Noutras empresas" passa a chamar
      `store.openResult(m.company, m.id)`; remover `openOther`.
- [X] T004 [P] [US1] Em src/app/org-graph.ts, no fim da reconstrução, trocar `applySelection(false)` por
      `applySelection(!!this.store.selectedId())`, para centrar o nó selecionado (research R1).
- [X] T005 [US1] Em src/app/org-tree.ts, pedir `otherMatches(..., 51)`, mostrar os primeiros 50 e, se houver 51, a
      nota "Há mais resultados; refine a pesquisa." no fim da secção (research R4, FR-010).

**Checkpoint**: US1 funciona sozinha.

---

## Phase 4: User Story 2 - Nome da organização e cargo em todas (Priority: P2)

**Goal**: o nome de uma empresa aparece como resultado próprio e abre-a; um cargo mostra resultados de todas.

**Independent Test**: [quickstart.md](quickstart.md) cenários 4, 5 e 7.

- [X] T006 [P] [US2] Em src/app/companies.ts, implementar `companyMatches(companies, q)` conforme
      [data-model.md](data-model.md) `CompanyMatch.name`.
- [X] T007 [P] [US2] Em src/app/companies.spec.ts, testar `companyMatches`: ignora maiúsculas; texto vazio devolve
      nenhuma; inclui a empresa aberta; mantém a ordem da lista.
- [X] T008 [US2] Em src/app/org-tree.ts, acrescentar a secção "Empresas" antes de "Noutras empresas", com um botão
      por empresa (ícone `business`) que chama `store.openResult(name)`.
- [X] T009 [US2] Em src/app/org-tree.ts, quando a árvore fica vazia mas há resultados de empresa ou de pessoa
      noutras empresas, mostrar "Sem resultados nesta empresa" em vez de "Sem resultados" (research R6).
- [X] T010 [P] [US2] Em src/app/app.html, mudar o placeholder da pesquisa para "Pesquisar pessoa, cargo, cliente ou
      empresa" (research R5).

**Checkpoint**: US1 e US2 funcionam.

---

## Phase 5: User Story 3 - Restringir à organização atual (Priority: P3)

**Goal**: o âmbito "Empresa atual" esconde os resultados de fora e fica guardado.

**Independent Test**: [quickstart.md](quickstart.md) cenário 6.

- [X] T011 [US3] Em src/app/org.store.ts, acrescentar `searchScope` conforme [data-model.md](data-model.md)
      `SearchScope.searchScope` (valor inicial do `localStorage`, um `effect` guarda cada mudança).
- [X] T012 [US3] Em src/app/org.store.spec.ts, testar `searchScope`: começa em `'all'`; depois de `set('current')` e
      `TestBed.tick()`, um store novo lê `'current'`; um valor guardado inválido dá `'all'`.
- [X] T013 [US3] Em src/app/app.html, acrescentar um `<select>` "Todas as empresas" / "Empresa atual" à esquerda do
      campo de pesquisa, ligado a `store.searchScope`, com `aria-label="Âmbito da pesquisa"` (research R5).
- [X] T014 [US3] Em src/app/org-tree.ts, com `searchScope() === 'current'`, as secções "Empresas" e "Noutras
      empresas" ficam vazias (FR-003).

**Checkpoint**: as três histórias funcionam.

---

## Phase 6: Polish

- [X] T015 [P] Correr Prettier nos ficheiros alterados.
- [X] T016 Correr `npx ng test --watch=false` e `npx ng build`, a partir de `C:\repos\Organograma-app` (C maiúsculo).
- [X] T017 Validar os 8 cenários de [quickstart.md](quickstart.md) no browser.

---

## Dependencies & Execution Order

- Foundational (T001–T002) → US1, US2 e US3.
- US1, US2 e US3 mexem todas em `org-tree.ts`, por isso fazem-se uma de cada vez: US1 → US2 → US3.
- Dentro de cada história, as tarefas [P] tocam em ficheiros diferentes.

## Parallel Example

```text
US1: T003 (org-tree.ts) e T004 (org-graph.ts)
US2: T006 (companies.ts), T007 (companies.spec.ts) e T010 (app.html)
```

## Implementation Strategy

- **MVP**: Foundational + US1 (5 tarefas). Fecha as falhas da navegação que já existe.
- Depois US2 (resultados de empresa) e US3 (âmbito), cada uma validada pelo seu cenário do quickstart.
