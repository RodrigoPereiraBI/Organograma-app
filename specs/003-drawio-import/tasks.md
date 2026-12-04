---

description: "Task list for 003-drawio-import"
---

# Tasks: Importar o export JSON do draw.io

**Input**: Design documents from `/specs/003-drawio-import/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/drawio-json.md, quickstart.md

**Tests**: São obrigatórios para a lógica pura (constituição, princípio VI).

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup

- [X] T001 Emendar .specify/memory/constitution.md para a v1.1.0 (MINOR): em "Restrições Técnicas", retirar "formato plano `managerId`" de fora de âmbito e acrescentar "Import do export JSON do draw.io (feature 003)". Atualizar a data "Last Amended" e o Sync Impact Report. Atualizar também docs/handoff.md §2 (linha "Formato do JSON") e §5

---

## Phase 2: Foundational

- [X] T002 Em src/app/org.ts, extrair `validateOrg(data: unknown): OrgNode` do `parseOrg` atual, sem mudar as mensagens. Criar `parseInput(text): { root: OrgNode; warnings: string[] }`, que faz `JSON.parse` uma só vez e, se `isDrawio(data)`, chama `fromDrawio`. Valida sempre o resultado com `validateOrg`. Manter `parseOrg(text)` como `parseInput(text).root`, para os testes da 001 não mudarem (research R1)
- [X] T003 Em src/app/org.store.ts, acrescentar `warnings = signal<string[]>([])`. `load()` passa a usar `parseInput`: no sucesso faz também `warnings.set(result.warnings)`, e na falha não mexe (data-model.md, `OrgStore.warnings`)

---

## Phase 3: User Story 1 - Carregar o export do draw.io (P1) 🎯 MVP

**Independent Test**: quickstart D1 e D3

- [X] T004 [P] [US1] Criar src/app/drawio.spec.ts com:
  - a fixture do exemplo real (cells com `id`, `type`, `label`, `source` e `target`, sem `html`);
  - os testes de US1: forma do resultado, label de 3 linhas, `Clientes:` e formato aninhado ainda aceite via `parseInput`.
- [X] T005 [US1] Criar src/app/drawio.ts:
  - `isDrawio(d)`;
  - `labelToPerson(id, label)`, que devolve nome, cargo e clientes (research R3; data-model.md `DrawioDoc.cell.label`);
  - `fromDrawio(doc)`, que constrói `children` pela ordem das caixas, com a raiz única ou a raiz virtual `__org__` (data-model.md: `DrawioDoc.pages`, `DrawioDoc.pages[0].cells`, `DrawioDoc.cell.type`, `DrawioDoc.cell.id`, `DrawioDoc.cell.source`/`cell.target`), e erros de páginas, células e caixas segundo contracts/drawio-json.md.
- [X] T006 [US1] Em src/app/json-loader.ts, aceitar o export no mesmo `<input type=file>` (sem mudanças além de já passar por `store.load`) e mostrar `store.warnings()` numa lista discreta (cinzento/âmbar, `role="status"`) por baixo dos botões

---

## Phase 4: User Story 2 - Perceber e corrigir problemas do desenho (P1)

**Independent Test**: quickstart D1, D2 e D5

- [X] T007 [P] [US2] Em src/app/drawio.spec.ts, acrescentar testes dos avisos: seta para si próprio, seta solta, várias raízes e várias páginas. Acrescentar também os erros: 2 chefes, ciclo, caixa sem nome e export sem pessoas. Os textos são os de contracts/drawio-json.md. O exemplo real tem de produzir exatamente 2 avisos de seta para si próprio, 1 de seta solta e 1 de raízes
- [X] T008 [US2] Em src/app/drawio.ts, implementar os avisos e os erros por esta ordem: setas ignoradas, 2 chefes, ciclos e raízes (research R2, R4). Deduplicar setas iguais

---

## Phase 5: Polish

- [X] T009 [P] Correr `npx prettier --write src` e depois `npm test -- --watch=false` (a partir de `C:\`) e `npx ng build`
- [X] T010 Percorrer os cenários D1–D5 de specs/003-drawio-import/quickstart.md no `npm start`

---

## Dependencies & Execution Order

- T001 pode ir em paralelo com tudo, mas tem de estar feita antes do merge (é o gate da constituição)
- T002 → T003 → US1 → US2 → Polish. T004 e T007 (testes) podem ser escritas antes da respetiva implementação
- A US2 depende da US1 (mesmo ficheiro `drawio.ts`)

## Implementation Strategy

MVP = US1, que já carrega o export real. A US2 torna visíveis os erros do desenho e é necessária antes de usar
dados reais.
