---
description: "Task list for feature 007: novos campos de dados"
---

# Tasks: Novos campos de dados (categoria, telefone, email)

**Input**: Design documents from `/specs/007-new-data-fields/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/org-json.md, quickstart.md

**Tests**: a constituição (princípio VI) exige testes Vitest na lógica pura. Há tarefas de teste para a validação,
o email, os grupos e o filtro. Os componentes não têm suites novas.

**Organization**: tarefas por user story. As duas são P1 e independentes depois da fase 2.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode correr em paralelo (ficheiros diferentes, sem dependências pendentes)
- **[Story]**: US1 (contactos no painel), US2 (categoria no menu)

---

## Phase 1: Setup

Nada a fazer: não há dependências nem ficheiros novos (plan.md, Technical Context).

---

## Phase 2: Foundational (bloqueia as duas stories)

**Purpose**: o tipo e a validação dos três campos novos, de que as duas stories dependem.

- [X] T001 Em src/app/org.ts, acrescentar a `OrgNode` os campos opcionais `phone`, `email` e `category`
  ([data-model.md](data-model.md) `OrgNode.phone`, `OrgNode.email`, `OrgNode.category`). Em `validateOrg`,
  recusar cada um quando existe e não é texto, com as mensagens de [contracts/org-json.md](contracts/org-json.md)
  ("Erros novos"). O `category` valida-se em qualquer nó, mas só o da raiz é usado (research R1).
- [X] T002 Em src/app/org.spec.ts, acrescentar testes: um ficheiro sem os campos novos carrega como antes;
  `phone`/`email`/`category` com texto são aceites; cada um com um número (ex.: `"phone": 123`) dá a mensagem
  de erro exata do contrato.

**Checkpoint**: `npx ng test --watch=false` passa (a partir de `C:\`, com o "C" em maiúscula). Os ficheiros antigos continuam
a carregar.

---

## Phase 3: User Story 1 - Ver o telefone e o email de uma pessoa (Priority: P1) 🎯 MVP

**Goal**: o painel de detalhe mostra o email e o telefone quando existem, clicáveis, e não mostra nada quando
não existem. Um email inválido gera um aviso e fica escondido.

**Independent Test**: quickstart.md, cenários 1 a 4.

### Tests for User Story 1

- [X] T003 [US1] Em src/app/org.spec.ts, acrescentar testes para `isEmail` (válidos, "ana@", "ana empresa.pt",
  espaços nas pontas) e para `emailWarnings` (uma mensagem por pessoa com email inválido, no formato de
  [data-model.md](data-model.md) "Derivados"; nenhuma para emails vazios, válidos ou em falta). Acrescentar um
  teste em que `parseInput` devolve esses avisos e a árvore fica igual. Confirmar que os testes que já existem
  para `infoHref` continuam a passar.

### Implementation for User Story 1

- [X] T004 [US1] Em src/app/org.ts, extrair a regex de email do `infoHref` para `export function isEmail(v)`
  (com trim) e pôr o `infoHref` a usá-la (research R3). Acrescentar `export function emailWarnings(root)`, que
  percorre a árvore e implementa a regra de `OrgNode.email` em [data-model.md](data-model.md): um aviso por
  email preenchido e inválido, sem alterar os nós. Em `parseInput`, juntar `emailWarnings(root)` aos avisos
  devolvidos, nos dois caminhos (nested e draw.io).
- [X] T005 [US1] Em src/app/detail-panel.ts, acrescentar um `computed` `contacts` com os pares
  `['Email', email]` (só se `isEmail`) e `['Telefone', phone]` (só se `phone?.trim()` não for vazio), segundo
  `OrgNode.email` e `OrgNode.phone` em [data-model.md](data-model.md). No template, logo a seguir ao
  cabeçalho, mostrar um bloco `<h3>Contactos</h3>` + `<dl>` só quando `contacts().length`. Usar o mesmo markup
  do bloco "Informação" e o `href()` (= `infoHref`) para as ligações `mailto:`/`tel:`; sem ligação, mostrar o
  valor como texto. Usar só utilitários Tailwind.
- [X] T006 [US1] Em public/examples/sample-org.json, dar à Ana Silva (`ceo`) `"email": "ana.silva@exemplo.pt"` e
  `"phone": "+351 912 345 678"`, e a mais uma pessoa só um `email`. O João Lopes (`dev1`) fica sem contactos
  (quickstart cenário 1).

**Checkpoint**: a US1 funciona sozinha. O painel mostra os contactos, esconde o que falta, e um email inválido
dá aviso.

---

## Phase 4: User Story 2 - Agrupar e filtrar organizações por categoria (Priority: P1)

**Goal**: o seletor de empresas agrupa por categoria e tem um filtro. Nada disto aparece quando nenhuma
empresa tem categoria.

**Independent Test**: quickstart.md, cenários 5 a 8.

### Tests for User Story 2

- [X] T007 [P] [US2] Em src/app/companies.spec.ts, acrescentar testes para `categoryOf` (em falta, vazio ou só
  espaços dá `null`; faz trim), para `groupByCategory` ("Banca"/"banca "/"BANCA" num só grupo com o rótulo da
  primeira forma; ordem alfabética em `pt`; "Sem categoria" (`null`) no fim; dentro do grupo, a ordem da lista)
  e para `filterGroups` (`null` → todos; chave que existe → só esse grupo; chave que já não existe → todos).
- [X] T008 [P] [US2] Em src/app/org.store.spec.ts, acrescentar um teste: com duas empresas de "Banca" e uma
  sem categoria à vista, `setCategoryFilter('banca')` muda `current` para a primeira de "Banca" e
  `visibleGroups()` só tem esse grupo. `setCategoryFilter(null)` mostra os dois grupos e mantém `current`.

### Implementation for User Story 2

- [X] T009 [US2] Em src/app/companies.ts, implementar `categoryOf`, `groupByCategory` e `filterGroups` conforme
  [data-model.md](data-model.md) "Company" (`categoryOf`, derivado de `OrgNode.category` da raiz) e
  "Derivados". `Company` e o formato guardado não mudam (research R2).
- [X] T010 [US2] Em src/app/org.store.ts, acrescentar `categoryFilter`, `groups`, `hasCategories`,
  `visibleGroups` e `setCategoryFilter(key)` conforme [data-model.md](data-model.md) "Estado no OrgStore"
  (research R5: se a empresa vista não estiver nos grupos visíveis, `switchTo` da primeira que estiver).
- [X] T011 [US2] Em src/app/app.html, quando `store.hasCategories()`: (a) antes do seletor de empresa,
  acrescentar um `<select aria-label="Categoria">` com "Todas" (valor vazio → `null`) e uma opção por grupo
  com rótulo (valor = rótulo com `trim().toLowerCase()`), que chama `store.setCategoryFilter`; (b) no seletor
  de empresa, iterar `store.visibleGroups()` e pôr as opções em `<optgroup [label]="g.label ?? 'Sem categoria'">`.
  Sem categorias, o seletor fica exatamente como hoje (iterar `store.companies()` sem optgroups). Reutilizar
  as classes Tailwind do seletor que já existe e cortar os rótulos longos com `max-w-*` + `text-ellipsis`
  (spec, Edge Cases). Se a chave estiver noutro sítio, passar a lógica para src/app/app.ts.
- [X] T012 [US2] Em public/examples/sample-org.json, acrescentar `"category": "Tecnologia"` à raiz (`ceo`).

**Checkpoint**: a US2 funciona sozinha. Grupos, filtro, "Sem categoria" e o caso sem categorias como hoje.

---

## Phase 5: Polish & Cross-Cutting

- [X] T013 Correr `npx prettier --write` nos ficheiros alterados (src/app/*.ts, src/app/app.html,
  public/examples/sample-org.json).
- [X] T014 Correr `npx ng test --watch=false` a partir de `C:\repos\Organograma-app` (com o "C" em maiúscula) e
  `npx ng build`. Os dois têm de passar.
- [X] T015 Seguir os 8 cenários de specs/007-new-data-fields/quickstart.md na aplicação a correr
  (`npm start`) e confirmar o resultado esperado de cada um.

---

## Dependencies & Execution Order

- **Phase 2** (T001–T002) bloqueia as duas stories.
- **US1** (T003–T006) e **US2** (T007–T012) são independentes entre si e podem ser feitas por qualquer ordem.
  A US1 é o MVP.
- Dentro da US1: T003 (testes) → T004 → T005. T006 é independente do código.
- Dentro da US2: T007/T008 (testes) → T009 → T010 → T011. T012 é independente do código.
- T006 e T012 mexem no mesmo ficheiro, por isso não correm em paralelo.
- T003 e T002 mexem em org.spec.ts, e T004 e T001 em org.ts: são sequenciais.
- **Polish** (T013–T015) depois das stories escolhidas.

## Parallel Example

```text
# Depois da fase 2, em paralelo:
US1: T003 → T004 → T005        (org.spec.ts, org.ts, detail-panel.ts)
US2: T007 + T008 → T009 → T010 → T011   (companies.spec.ts, org.store.spec.ts, companies.ts, org.store.ts, app.html)
```

## Implementation Strategy

1. Fase 2: tipos e validação.
2. US1, que é o MVP: contactos no painel. Validar com os cenários 1 a 4 do quickstart e parar, se for preciso.
3. US2: categorias no menu. Validar com os cenários 5 a 8.
4. Polish: Prettier, testes, build e quickstart completo.
