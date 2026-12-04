---
description: 'Task list for 004-multi-company'
---

# Tasks: Várias empresas ao mesmo tempo

**Input**: Design documents from `/specs/004-multi-company/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/storage.md, quickstart.md

**Tests**: São obrigatórios para a lógica pura (constituição, princípio VI), em `src/app/companies.spec.ts`.
Também há um teste leve do store com o `localStorage` do jsdom.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup

- [X] T001 [P] Emendar .specify/memory/constitution.md para a **v2.0.0** (MAJOR, porque redefine o princípio II).
      O princípio II passa a "sem backend nem autenticação; persistência só local, no browser do utilizador".
      Atualizar também o Sync Impact Report e a data. Em docs/handoff.md, atualizar a linha de persistência em §2/§5,
      se existir, e acrescentar "várias empresas (feature 004)"

---

## Phase 2: Foundational (bloqueia todas as stories)

- [X] T002 [P] Criar src/app/companies.spec.ts com testes de `upsert` (acrescenta no fim; um nome repetido
      substitui no mesmo sítio) e de `companyName` (`"acme.json"` → `"acme"`, `"a.b.json"` → `"a.b"`; sem ficheiro →
      `root.name`) (quickstart, Testes automáticos)
- [X] T003 Criar src/app/companies.ts:
  - `interface Company { name: string; root: OrgNode }`;
  - `upsert(list, company)`;
  - `companyName(fileName, root)`.

  Seguir data-model.md, `Company.name` e `Company.root`, e research R3

- [X] T004 Em src/app/org.store.ts, seguir data-model.md, `OrgStore.companies`, `OrgStore.current`,
      `OrgStore.root` e a tabela de transições:
  - substituir `root = signal(...)` por `companies = signal<Company[]>([])`, `current = signal<string | null>(null)` e
    `root = computed(...)`;
  - `load(text, fileName?)` faz o upsert e muda `current`;
  - acrescentar `switchTo(name)`, que limpa a seleção, fecha o detalhe e mantém a pesquisa (research R2);
  - em src/app/app.ts, o effect que limpa a caixa de pesquisa passa a reagir a `store.query()` vazio, e não a
    `store.root()`. Assim, mudar de empresa não apaga a pesquisa.

---

## Phase 3: User Story 1 - Carregar várias empresas e mudar entre elas (P1) 🎯 MVP

**Goal**: carregar acrescenta empresas, escolhe-se a empresa num seletor e as empresas ficam guardadas no browser.

**Independent Test**: quickstart M1, M2, M3, M5, M7 e M8

- [X] T005 [US1] Em src/app/companies.spec.ts, acrescentar testes de `readStored(text)`, com todos os casos da
      tabela "Leitura no arranque" de contracts/storage.md: chave ausente, texto ilegível, entrada inválida e nomes
      repetidos
- [X] T006 [US1] Em src/app/companies.ts, implementar `readStored(text: string | null): { companies; warnings }`.
      Valida cada `root` com `validateOrg` de src/app/org.ts e cada `Company.name` segundo data-model.md. Nunca lança
      erro
- [X] T007 [US1] Em src/app/org.store.ts, tratar da persistência:
  - no construtor, ler `localStorage['orgchart.companies.v1']` com `readStored`, pôr `current` na primeira empresa
    e passar os avisos para `warnings`;
  - um `effect` escreve `companies` (ou remove a chave se a lista estiver vazia) e apanha o erro de quota com o
    aviso do contrato (contracts/storage.md, secção "Escrita").

  Criar src/app/org.store.spec.ts com estes casos:
  - duas cargas mantêm as duas empresas;
  - um `load` falhado não muda nada;
  - o `localStorage` reflete a lista;
  - um store novo relê as empresas guardadas.

- [X] T008 [P] [US1] Em src/app/json-loader.ts, passar `f.name` a `store.load(text, f.name)` no upload. O texto
      colado e o exemplo continuam sem nome de ficheiro
- [X] T009 [US1] Em src/app/app.html e src/app/app.ts, pôr um `mat-select` "Empresa" no cabeçalho com
      `store.companies()` pela ordem e o valor `store.current()`, ligado a `store.switchTo`. Só aparece com pelo menos
      uma empresa. Largura máxima com reticências, e o nome completo no `title` (Edge Cases: 20+ empresas)

---

## Phase 4: User Story 2 - Remover uma empresa (P2)

**Independent Test**: quickstart M6

- [X] T010 [US2] Em src/app/org.store.ts, acrescentar `remove(name)`: se era a empresa vista, passa à seguinte,
      à anterior ou a `null`, e limpa a seleção (data-model.md, Transições). Acrescentar o teste em
      src/app/org.store.spec.ts
- [X] T011 [US2] Em src/app/app.html, pôr ao lado do seletor um `mat-icon-button` com
      `aria-label="Remover empresa"` e o ícone `delete`, que chama `store.remove(store.current()!)`

---

## Phase 5: User Story 3 - Encontrar uma pessoa noutra empresa (P3)

**Independent Test**: quickstart M4

- [X] T012 [US3] Em src/app/companies.spec.ts, testar `otherMatches(companies, current, q, limit = 50)`:
  - exclui a empresa vista;
  - usa a mesma regra de `matchInfo` (nome, cargo e clientes);
  - respeita o limite;
  - com `q` vazio, devolve `[]`.
- [X] T013 [US3] Em src/app/companies.ts, implementar `otherMatches`. Devolve
      `{ company, id, name, role }[]` pela ordem das empresas e de cada árvore (research R2)
- [X] T014 [US3] Em src/app/org-tree.ts, quando houver pesquisa, mostrar por baixo da árvore uma secção
      "Noutras empresas" com botões "Nome — Cargo · Empresa". Um clique faz `store.switchTo(company)` e depois
      `store.select(id)`. A secção fica escondida quando não há resultados

---

## Phase 6: Polish

- [X] T015 [P] Correr `npx prettier --write src specs/004-multi-company` e depois `npm test -- --watch=false` (a
      partir de `C:\`) e `npx ng build`
- [X] T016 Percorrer M1–M8 de specs/004-multi-company/quickstart.md no `npm start` e medir o SC-002 (10 empresas de
      200 pessoas: mudar de empresa e pesquisar em < 1 s)
- [X] T017 [P] Atualizar o README.md: várias empresas, seletor, e onde ficam guardadas (com a nota de que limpar o
      browser as apaga)

---

## Dependencies & Execution Order

- T001 pode ir em paralelo com tudo, mas tem de estar feita antes do merge (é o gate da constituição).
- T002 → T003 → T004 bloqueiam as stories.
- US1 (T005–T009) vem antes de US2, porque a remoção também tem de atualizar o armazenamento. A US3 só depende da
  fase 2 e pode ser feita em paralelo com a US2.
- Dentro de cada story, o teste vem antes da implementação. T008 [P] mexe noutro ficheiro e pode ir em paralelo com
  T005–T007.

## Parallel Example

```text
Depois de T004:  T005→T006→T007 (companies + store)  ‖  T008 (json-loader.ts)
Depois da US1:   T010→T011 (US2)  ‖  T012→T013→T014 (US3)
Polish:          T015 ‖ T017
```

## Implementation Strategy

- **MVP = US1.** Já permite ter várias empresas, mudar entre elas e mantê-las ao recarregar.
- A **US2** evita que a lista só cresça.
- A **US3** acelera a navegação quando há muitas empresas.
- Fazer a validação manual (T016) no fim de cada story, e não só no fim de tudo.
