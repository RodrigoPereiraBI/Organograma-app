---

description: "Task list for 005-person-info-edit"
---

# Tasks: Acrescentar informação às pessoas (contactos, clientes, …)

> **Adiada (2026-12-04)**: a pedido do utilizador, fica para implementar mais à frente. Nada desta lista foi feito,
> nem a emenda da constituição (T001). Para retomar: `/speckit-implement` com `.specify/feature.json` a apontar
> para `specs/005-person-info-edit`.

**Input**: Design documents from `/specs/005-person-info-edit/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/org-json-contacts.md,
contracts/storage-edits.md, quickstart.md

**Tests**: São obrigatórios para a lógica pura (constituição, princípio VI). A fusão com uma base nova (FR-010) e a
idempotência do export (FR-014) são as partes de maior risco.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup

- [ ] T001 [P] Emendar .specify/memory/constitution.md para a **v2.1.0** (MINOR):
  - em "Restrições Técnicas", passa a estar no âmbito a edição da informação das pessoas (contactos, clientes e
    campos livres) e a exportação JSON (feature 005);
  - continuam fora de âmbito a edição da hierarquia, de nomes e de cargos, e o virtual scroll;
  - atualizar o Sync Impact Report e a linha da versão;
  - em docs/handoff.md §5, tirar "edição da estrutura" e "exportação" da lista de fora de âmbito só na parte que
    passa a ser feita, e acrescentar a nota da feature 005.

---

## Phase 2: Foundational (bloqueia todas as stories)

- [ ] T002 [P] Em src/app/org.spec.ts, acrescentar casos de `parseOrg` com `contacts`: válido, não-lista, tipo
  inválido, valor vazio e `other` sem `label`, com as mensagens de contracts/org-json-contacts.md
- [ ] T003 Em src/app/org.ts:
  - exportar `type ContactType` e `interface Contact`;
  - acrescentar `contacts?: Contact[]` a `OrgNode`;
  - validar em `validateOrg` (data-model.md `Contact.type`, `Contact.label`, `Contact.value`; `OrgNode.contacts`).
- [ ] T004 [P] Criar src/app/person-edit.spec.ts com os testes de `diffPerson`, `applyEdit` e `applyEdits`:
  - `applyEdit(base, diffPerson(base, draft))` equivale ao `draft`;
  - um rascunho igual à base dá `null`;
  - idempotência: aplicar duas vezes é igual a aplicar uma (research R2);
  - id inexistente sem erro.
- [ ] T005 Criar src/app/person-edit.ts:
  - tipos `PersonEdit` e `Draft` (`{ contacts: Contact[]; clients: string[]; info: [string, string][] }`);
  - `draftOf(node)`;
  - chaves `clientKey` e `contactKey` (research R2);
  - `diffPerson(base, draft): PersonEdit | null`;
  - `applyEdit(node, edit)`;
  - `applyEdits(root, edits)`, que copia só os nós alterados.

  Seguir data-model.md: `PersonEdit.clients`, `PersonEdit.contacts` e `PersonEdit.info`.
- [ ] T006 Em src/app/companies.ts, acrescentar `edits?: Record<string, PersonEdit>` a `Company` (data-model.md
  `Company.edits`). `upsert` passa a manter os `edits` da empresa com o mesmo nome e a trocar só `root`. Testar em
  src/app/companies.spec.ts
- [ ] T007 Em src/app/org.store.ts, seguir data-model.md, `OrgStore.root` e `OrgStore.saveEdit`:
  - `root` = `applyEdits(company.root, company.edits ?? {})`;
  - `saveEdit(id, draft)` usa o nó da **base** (não o visto) para o `diffPerson` e grava ou retira `edits[id]`.

  Testar em src/app/org.store.spec.ts.
- [ ] T008 Criar src/app/person-form.ts, standalone, com input `node: OrgNode`, um rascunho `signal(draftOf(node))`
  e os botões Guardar e Cancelar, ambos com o output `done`. Em src/app/detail-panel.ts:
  - acrescentar o signal `editing`;
  - um botão "Editar" (ícone `edit`), escondido quando `id === "__org__"` (quickstart E8);
  - mostrar `<app-person-form>` em vez da vista quando se está a editar;
  - `editing` volta a `false` ao mudar de seleção.

---

## Phase 3: User Story 1 - Acrescentar contactos (P1) 🎯 MVP

**Independent Test**: quickstart E1, E2

- [ ] T009 [US1] Em src/app/person-edit.spec.ts, testar:
  - `validateDraft` nos contactos: emails e telefones válidos e inválidos (research R3), `other` sem etiqueta e
    valor vazio;
  - `contactHref`: mailto, tel só com dígitos e `+`, http para Outro, e `null` nos outros casos.
- [ ] T010 [US1] Em src/app/person-edit.ts, implementar:
  - `validateDraft(draft): Record<string, string>`, com chaves do tipo `contacts.0.value` (parte dos contactos);
  - `contactHref(c)` (research R5).
- [ ] T011 [US1] Em src/app/person-form.ts, criar a secção "Contactos":
  - cada linha tem um `<select>` de tipo (Email, Telefone ou Outro), a etiqueta (só para Outro), o valor e um botão
    remover;
  - um botão "Acrescentar contacto";
  - os erros de `validateDraft` aparecem junto a cada campo;
  - o Guardar fica inativo enquanto houver erros.
- [ ] T012 [US1] Em src/app/detail-panel.ts, criar a secção "Contactos" na vista: Email e Telefone como ligações
  (`contactHref`), Outro com a etiqueta. Fica escondida se não houver contactos

---

## Phase 4: User Story 2 - Clientes e campos livres (P1)

**Independent Test**: quickstart E3, E4

- [ ] T013 [US2] Em src/app/person-edit.spec.ts, testar:
  - `validateDraft` nos campos livres: nome ou valor vazio e nome repetido;
  - clientes repetidos (maiúsculas e espaços) fundidos pelo `diffPerson`/`applyEdit`.
- [ ] T014 [US2] Em src/app/person-edit.ts, completar `validateDraft` com os campos livres (chaves `info.<i>.key`
  e `info.<i>.value`). Ignorar clientes vazios
- [ ] T015 [US2] Em src/app/person-form.ts, criar as secções "Clientes" e "Informação":
  - **Clientes:** chips com um botão remover e um input que acrescenta com Enter ou "+";
  - **Informação:** linhas com nome e valor, um botão remover e "Acrescentar campo".

  Depois de guardar, a pesquisa já usa os clientes novos (SC-004), sem código extra, porque `filtered` deriva de
  `root`.

---

## Phase 5: User Story 3 - Não perder o que acrescentei (P2)

**Independent Test**: quickstart E5, E6

- [ ] T016 [US3] Testes de fusão com uma base nova (FR-010), em src/app/person-edit.spec.ts:
  - um cliente novo do ficheiro aparece;
  - um cliente retirado continua retirado;
  - um campo mudado ganha ao do ficheiro;
  - um id que desapareceu é ignorado.

  Em src/app/org.store.spec.ts: `load` do mesmo ficheiro mantém as alterações e a recarga da página (store novo)
  também. Em src/app/companies.spec.ts: `readStored` com `edits` válidos e inválidos (contracts/storage-edits.md).
- [ ] T017 [US3] Em src/app/companies.ts, validar `edits` em `readStored`. Um id com forma inválida é descartado e
  dá o aviso do contrato; uma empresa com `edits` inválidos carrega na mesma

---

## Phase 6: User Story 4 - Descarregar a empresa (P3)

**Independent Test**: quickstart E7

- [ ] T018 [US4] Em src/app/org.store.spec.ts, testar `exportCurrent()`:
  - `fileName` = `<empresa>.json`;
  - `parseInput(text).root` é igual a `root()`;
  - carregar o texto como a mesma empresa não altera `root()` (FR-014, SC-006).
- [ ] T019 [US4] Implementar `exportCurrent()` em src/app/org.store.ts (research R6). Em src/app/app.html e
  src/app/app.ts, pôr um botão `mat-icon-button` "Descarregar empresa" (ícone `download`) ao lado do "Remover
  empresa", que cria um `Blob`, um `<a download>` e liberta o URL

---

## Phase 7: Polish

- [ ] T020 [P] Correr `npx prettier --write src specs/005-person-info-edit` e depois `npm test -- --watch=false`
  (a partir de `C:\`) e `npx ng build`
- [ ] T021 Percorrer E1–E8 de specs/005-person-info-edit/quickstart.md no `npm start`, sem erros na consola.
  Atualizar o README.md: editar a informação, descarregar, e a nota de que a ligação é feita pelo identificador da
  pessoa (caixas redesenhadas no draw.io perdem a informação)

---

## Dependencies & Execution Order

- T001 pode ir em paralelo com tudo, mas tem de estar feita antes do merge.
- Fase 2: T002 → T003, e T004 → T005. Depois T006 → T007 → T008. T002 e T004 podem ser escritas em paralelo.
- A US1 e a US2 mexem nos mesmos ficheiros (`person-edit.ts` e `person-form.ts`), por isso vão em sequência: US1 e
  depois US2.
- A US3 depende só da fase 2 e pode ir em paralelo com a US1 e a US2.
- A US4 depende só da fase 2.
- Polish no fim.

## Parallel Example

```text
Fase 2:  T002 ‖ T004   →  T003 ‖ T005  →  T006 → T007 → T008
Stories: (T009→T012 → T013→T015)  ‖  (T016→T017)  ‖  (T018→T019)
Polish:  T020 → T021
```

## Implementation Strategy

- **MVP = fase 2 + US1:** já se acrescentam contactos, que ficam guardados e são clicáveis.
- **US2:** clientes e campos livres. Junta-se à US1, porque partilha o formulário.
- **US3:** blinda a fusão com novas versões do ficheiro. É obrigatória antes de usar com o draw.io real.
- **US4:** exportação.
- Correr os cenários manuais no fim de cada story.
