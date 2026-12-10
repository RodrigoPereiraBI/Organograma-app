---
description: "Task list for feature 009: título do nó (nome / cargo)"
---

# Tasks: Título do nó: nome ou cargo

**Input**: Design documents from `/specs/009-node-title-toggle/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: a constituição (princípio VI) exige testes Vitest na lógica pura: `titleOf`, `nodeCard` e a persistência de
`titleBy`.

**Organization**: a US1 (ver pelos cargos) e a US2 (voltar aos nomes) são o mesmo controlo. A US1 entrega o toggle e
as duas vistas, e a US2 é só a volta e a verificação dessa parte.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup

Nada a fazer: não há dependências nem ficheiros novos.

---

## Phase 2: Foundational

- [X] T001 Em src/app/org.ts:
  - implementar `titleOf(n, mode)` conforme [data-model.md](data-model.md) "Funções puras" (research R2);
  - mudar `toElements(root, mode = 'name')` para usar `titleOf` e chamar `nodeCard(title, sub, n.name)`.
- [X] T002 Em src/app/node-card.ts, mudar a assinatura para `nodeCard(title, sub, avatarName = title)`. As iniciais
  passam a vir de `avatarName` (research R3); o resto do desenho não muda.
- [X] T003 [P] Em src/app/org.spec.ts, acrescentar testes de `titleOf`: em modo nome; em modo cargo; com cargo vazio
  ou só com espaços em modo cargo, que devolve o nome como título. Acrescentar também um teste em que
  `toElements(SAMPLE, 'role')` gera imagens diferentes das de `'name'`.
- [X] T004 [P] Em src/app/node-card.spec.ts, acrescentar um teste: `nodeCard('CEO', 'Ana Silva', 'Ana Silva')`
  desenha as iniciais "AS" e o título "CEO".
- [X] T005 Em src/app/org.store.ts, acrescentar `titleBy` conforme [data-model.md](data-model.md) `OrgStore.titleBy`
  (o valor inicial vem do `localStorage`, e um `effect` guarda cada mudança). Acrescentar em
  src/app/org.store.spec.ts um teste: depois de `titleBy.set('role')` e `TestBed.tick()`, um `fresh()` lê `'role'`;
  um valor guardado inválido dá `'name'`.

**Checkpoint**: `npx ng test --watch=false` passa.

---

## Phase 3: User Story 1 - Ver a organização pelos cargos (Priority: P2) 🎯 MVP

**Goal**: com "Cargo", o diagrama e a árvore mostram o cargo como título, em todas as organizações e depois de
reabrir a aplicação.

**Independent Test**: quickstart.md, cenários 1 a 6.

- [X] T006 [US1] Em src/app/org-graph.ts:
  - acrescentar, antes de "Empilhar subordinados", um `mat-button-toggle-group` com `aria-label="Título"` e dois
    botões, `Nome` (valor `name`) e `Cargo` (valor `role`), ligado a `store.titleBy` (importar
    `MatButtonToggleModule`);
  - no effect que reconstrói o grafo, ler `untracked(this.store.titleBy)` e passá-lo a `toElements(root, mode)`;
  - acrescentar um effect novo que, quando o `titleBy` muda, atualiza `data('image')` de cada nó com
    `nodeCard(titleOf(n, mode).title, titleOf(n, mode).sub, n.name)`, sem remover elementos nem correr o layout
    (FR-008, research R3).

  Se for preciso CSS próprio para o toggle ficar com fundo branco como os outros botões, acrescentá-lo ao bloco de
  estilos que já existe, com o comentário a explicar porquê.
- [X] T007 [US1] Em src/app/org-tree.ts, o primeiro `<span>` de texto de cada linha (em destaque) passa a mostrar
  `titleOf(node, store.titleBy()).title` e o segundo (cinzento) `.sub`. Os dois continuam a passar pelo `hl()`
  (research R5). O tooltip não muda.

**Checkpoint**: a US1 funciona sozinha.

---

## Phase 4: User Story 2 - Voltar aos nomes com um clique (Priority: P2)

**Goal**: um clique em "Nome" repõe os nomes como título.

**Independent Test**: quickstart.md, cenário 7.

- [X] T008 [US2] Verificar em src/app/org-graph.ts que, depois de um clique em "Nome" com o modo em "Cargo", o effect
  do T006 repõe as imagens com o nome como título, e que a árvore (src/app/org-tree.ts) também volta. Corrigir se não
  repuser.

---

## Phase 5: Polish & Cross-Cutting

- [X] T009 Correr `npx prettier --write` nos ficheiros alterados (src/app/org.ts, node-card.ts, org.store.ts,
  org-graph.ts, org-tree.ts e os testes).
- [X] T010 Correr `npx ng test --watch=false` a partir de `C:\repos\Organograma-app` e `npx ng build`. Os dois têm de
  passar.
- [X] T011 Seguir os 7 cenários de specs/009-node-title-toggle/quickstart.md na aplicação a correr e confirmar o
  resultado esperado de cada um.

---

## Dependencies & Execution Order

- **Fase 2**: T001 e T002 primeiro, porque o T001 chama o `nodeCard` novo. Depois o T003 e o T004, em paralelo (são
  ficheiros diferentes). O T005 é independente dos outros quatro.
- **US1** (T006–T007) depois da fase 2. O T006 e o T007 são ficheiros diferentes, mas ambos usam o `titleBy` do T005.
- **US2** (T008) depois da US1.
- **Polish** no fim.

## Parallel Example

```text
Depois de T001+T002:   T003 (org.spec.ts)  ‖  T004 (node-card.spec.ts)  ‖  T005 (org.store.ts)
Depois de T005:        T006 (org-graph.ts) ‖  T007 (org-tree.ts)
```

## Implementation Strategy

1. Fase 2: a regra, o card e a preferência, com os testes.
2. US1, que é o MVP: o toggle, o diagrama sem perder o zoom e a árvore.
3. US2: confirmar a volta aos nomes.
4. Polish: Prettier, testes, build e o quickstart.
