---
description: "Task list for feature 008: edição da árvore no painel esquerdo"
---

# Tasks: Edição da árvore no painel esquerdo

**Input**: Design documents from `/specs/008-tree-edit-panel/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/storage-edits.md, quickstart.md

**Tests**: a constituição (princípio VI) exige testes Vitest na lógica pura. Há testes do `applyEdits`, por story, e do
store. O componente tem um smoke test.

**Organization**: tarefas por user story. As fases 1 e 2 bloqueiam todas. As stories US1 a US4 constroem partes
diferentes do `applyEdits` e da UI, e cada uma é testável sozinha. A fase 7 cobre o FR-014 a FR-016, que dependem de
haver edições.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode correr em paralelo (ficheiros diferentes, sem dependências pendentes)
- **[Story]**: US1 (acrescentar), US2 (corrigir dados e categoria), US3 (remover), US4 (mudar chefia)

---

## Phase 1: Setup

- [X] T001 Emendar .specify/memory/constitution.md para a v2.2.0, conforme research R12:
  - princípio III: a fonte é o JSON carregado mais as edições guardadas para ele, e as vistas derivam de
    `applyEdits`;
  - Restrições: "Fora de âmbito na v1: virtual scroll" (a edição sai daqui), e a edição só se faz a partir da árvore;
  - atualizar o Sync Impact Report, a versão e a data (2026-12-10).

---

## Phase 2: Foundational (bloqueia todas as stories)

**Purpose**: o modelo das edições, a persistência, a árvore aplicada no store e a estrutura da UI de edição.

- [X] T002 Criar src/app/edits.ts com estes tipos e funções:
  - os tipos `PersonEdit` e `CompanyEdits`, conforme [data-model.md](data-model.md): `PersonEdit.fields`,
    `PersonEdit.parent`, `PersonEdit.removed`, `CompanyEdits.people`, `CompanyEdits.category`;
  - `applyEdits(base, edits?)`, para já só com: sem `edits` → `{ root: base, warnings: [] }`; com `edits` → uma cópia
    profunda da base (o passo 1 do research R3) e `warnings: []`. Os passos 2 a 6 entram nas stories;
  - `descendantIds(node)`;
  - `exportJson(root)`.
- [X] T003 Em src/app/edits.ts, implementar `validateDraft`, `draftFromNode` e `fieldsFromDraft`, conforme
  [data-model.md](data-model.md) "Funções puras" e research R6:
  - o rascunho tem `name`, `role`, `phone`, `email`, `clientsText` e `infoText`;
  - os erros cobrem `PersonEdit.fields.name` (obrigatório), `PersonEdit.fields.email` (`isEmail` de src/app/org.ts) e
    as linhas de `info`;
  - os clientes repetidos (trim + minúsculas) fundem-se.
- [X] T004 Em src/app/edits.ts, implementar `readEdits(v)` conforme
  [contracts/storage-edits.md](contracts/storage-edits.md) "Leitura": nunca lança erros, descarta as entradas
  inválidas de `CompanyEdits.people` e devolve uma flag que diz se descartou alguma.
- [X] T005 Criar src/app/edits.spec.ts com testes para:
  - `applyEdits` sem edições (devolve a mesma base) e com edições vazias (uma cópia igual, que não altera a base);
  - `descendantIds`;
  - `validateDraft`: nome vazio, "carla@", linha de info sem ":", nome de info repetido;
  - a ida e volta entre `draftFromNode` e `fieldsFromDraft`, com fusão dos clientes repetidos;
  - `readEdits`: entradas inválidas descartadas e válidas mantidas; `null` ou um tipo errado dão `undefined`.
- [X] T006 Em src/app/companies.ts:
  - acrescentar `edits?: CompanyEdits` a `Company`, conforme [data-model.md](data-model.md) `Company.edits`;
  - o `upsert` com um nome que já existe mantém os `edits` da empresa antiga e troca só o `root` (FR-014);
  - o `readStored` chama `readEdits(e.edits)` e junta o aviso `Edições guardadas inválidas ignoradas em "<empresa>".`
    quando houver entradas descartadas.

  Acrescentar os testes correspondentes em src/app/companies.spec.ts.
- [X] T007 Em src/app/org.store.ts, conforme [data-model.md](data-model.md) "Estado no OrgStore":
  - `applied` (`computed`), `root` = `applied()?.root ?? null` e `editWarnings`;
  - `editMode = signal(false)` e `editing = signal(null)`;
  - um auxiliar privado `companyEdits(fn)`, que aplica `fn` aos `edits` da empresa vista e retira as entradas de
    `people` que ficarem vazias;
  - `switchTo` e `remove`: se `editing()` não for nulo, pedir `confirm('Há uma edição por guardar. Continuar?')` e não
    fazer nada se a resposta for não. Em caso de sim, limpar `editing` (research R8);
  - `setEditMode(on)`: ao desligar com uma edição aberta, pedir a mesma confirmação.
- [X] T008 Em src/app/json-loader.ts, a lista e o contador de avisos passam a usar
  `[...store.warnings(), ...store.editWarnings()]` (research R11).
- [X] T009 Criar src/app/tree-editor.ts (componente standalone `app-tree-editor`, só com utilitários Tailwind):
  - só se mostra com `store.editMode()`;
  - tem uma barra com os botões Acrescentar subordinado, Editar, Mudar chefia e Remover, que agem sobre
    `store.selected()` e ficam inativos sem seleção, e Categoria, Descarregar e Descartar edições;
  - por baixo, um `@switch (store.editing()?.kind)` com espaço para os formulários das stories;
  - regras dos botões (research R5): na raiz não há Mudar chefia nem Remover; na raiz virtual `__org__` há só
    Acrescentar subordinado.
- [X] T010 Em src/app/app.html e src/app/app.ts:
  - no cabeçalho, quando há empresas, acrescentar um botão toggle "Modo de edição" (`mat-icon-button`, ícone `edit`,
    `[attr.aria-pressed]`) que chama `store.setEditMode(!store.editMode())`;
  - pôr `<app-tree-editor />` no topo do `<aside>`, antes de `<app-org-tree />`, e importar o `TreeEditor` em app.ts.

**Checkpoint**: `npx ng test --watch=false` passa (a partir de `C:\repos\Organograma-app`) e `npx ng build` passa.
Ligar o modo de edição mostra a barra. Com o modo desligado, a aplicação está igual a hoje.

---

## Phase 3: User Story 1 - Adicionar uma pessoa por baixo de outra (Priority: P1) 🎯 MVP

**Goal**: o editor acrescenta um subordinado à pessoa selecionada, e a pessoa aparece na árvore, no diagrama e depois
de recarregar.

**Independent Test**: quickstart.md, cenário 2 e cenário 7 (recarregar).

- [X] T011 [US1] Em src/app/edits.spec.ts, acrescentar testes do `applyEdits`:
  - uma pessoa acrescentada (id que não está na base, com `parent` e `fields.name`) fica no fim dos filhos da chefia;
  - duas pessoas acrescentadas, uma por baixo da outra;
  - uma chefia que não existe põe a pessoa na raiz, com aviso;
  - um id acrescentado que já existe na base não é duplicado (idempotência, research R2).
- [X] T012 [US1] Em src/app/edits.ts, implementar no `applyEdits` os passos 2 e 3 do research R3, para pessoas
  **acrescentadas**:
  - criar o nó a partir de `PersonEdit.fields` ([data-model.md](data-model.md)), retirando os campos vazios;
  - ligá-lo à chefia de `PersonEdit.parent`, ou à raiz com o aviso
    `"<nome>" foi posto no topo: a chefia já não existe.`;
  - um id que já está na base não é criado.
- [X] T013 [US1] Em src/app/org.store.ts, implementar `addPerson(parentId, fields)`: grava
  `people[crypto.randomUUID()] = { parent, fields }` com `companyEdits`, seleciona a pessoa nova e fecha `editing`.
- [X] T014 [US1] Em src/app/tree-editor.ts, implementar o formulário do caso `'add'`:
  - um rascunho em signals locais e inputs nativos: nome, cargo, telefone, email, e as `<textarea>` de clientes (um
    por linha) e de "Informação" (`Nome: valor`);
  - os erros do `validateDraft` aparecem junto ao campo, e o botão Guardar fica inativo enquanto houver erros;
  - Guardar chama `store.addPerson(id, fieldsFromDraft(draft))` e Cancelar fecha sem alterar nada.

  Depois de guardar, se houver pesquisa ativa e a pessoa nova não bater nela, mostrar a nota do research R9.
- [X] T015 [US1] Em src/app/org.store.spec.ts, acrescentar um teste: com o modo de edição e uma empresa carregada,
  `addPerson('ceo', { name: 'Carla' })` põe a Carla como último filho da raiz, seleciona-a e grava-a no
  `localStorage`. Uma instância nova do store (`fresh()`) continua a mostrá-la.

**Checkpoint**: a US1 funciona sozinha.

---

## Phase 4: User Story 2 - Corrigir os dados de uma pessoa (Priority: P1)

**Goal**: o editor corrige o nome, o cargo, os contactos, os clientes e os campos livres de uma pessoa, e a categoria
da organização.

**Independent Test**: quickstart.md, cenários 3 e 4.

- [X] T016 [US2] Em src/app/edits.spec.ts, acrescentar testes do `applyEdits`:
  - `fields` numa pessoa da base substitui só os campos indicados, e os outros vêm da base;
  - `phone: ''` retira o telefone e `clients: []` retira os clientes;
  - uma pessoa da base que já não existe, com `fields`, dá o aviso do research R3 passo 5;
  - `category: 'X'` substitui a categoria da raiz e `category: ''` retira-a.
- [X] T017 [US2] Em src/app/edits.ts, implementar no `applyEdits` os passos 5 e 6 do research R3:
  - os `PersonEdit.fields` das pessoas da base ([data-model.md](data-model.md)), retirando os campos vazios, e o
    aviso para ids em falta;
  - `CompanyEdits.category`.
- [X] T018 [US2] Em src/app/org.store.ts, implementar:
  - `savePerson(id, fields)`, que junta os `fields` em `people[id].fields` e fecha `editing`;
  - `setCategory(v)`, que grava `edits.category`.
- [X] T019 [US2] Em src/app/tree-editor.ts:
  - implementar o caso `'edit'`: o mesmo formulário do `'add'`, preenchido com `draftFromNode(store.selected())`, que
    guarda com `store.savePerson`. Extrair o formulário para um `@let`/template partilhado ou para um método, para
    não o duplicar;
  - implementar o caso `'category'`: um `<input>` com a categoria atual (`categoryOf`) e Guardar/Cancelar, que chama
    `store.setCategory`. A raiz virtual `__org__` não tem Editar (research R5).

**Checkpoint**: a US2 funciona sozinha. Os dados novos aparecem na árvore, no diagrama, no detalhe e na pesquisa, e
a categoria nova aparece no menu.

---

## Phase 5: User Story 3 - Remover uma pessoa (Priority: P1)

**Goal**: remover uma pessoa, com uma escolha explícita para a equipa.

**Independent Test**: quickstart.md, cenário 5.

- [X] T020 [US3] Em src/app/edits.spec.ts, acrescentar testes do `applyEdits`:
  - `removed: 'reassign'` põe os filhos no lugar da pessoa, na mesma posição e com as suas equipas;
  - `'cascade'` retira a subárvore;
  - uma remoção na raiz é ignorada;
  - uma remoção de um id que já não existe não faz nada e não dá aviso;
  - uma remoção feita num ficheiro em que a pessoa ganhou subordinados novos aplica a escolha a esses subordinados.
- [X] T021 [US3] Em src/app/edits.ts, implementar no `applyEdits` o passo 4 do research R3 (`PersonEdit.removed`,
  [data-model.md](data-model.md)).
- [X] T022 [US3] Em src/app/org.store.ts, implementar `removePerson(id, mode)`:
  - grava `people[id].removed = mode`;
  - seleciona a chefia (o penúltimo elemento de `selectedPath()`);
  - se `editing()?.id === id`, fecha `editing`.
- [X] T023 [US3] Em src/app/tree-editor.ts, implementar o caso `'remove'`:
  - sem equipa: `confirm('Remover «nome»?')` e `removePerson(id, 'reassign')`;
  - com equipa: a mensagem "Remover «nome»? Tem N pessoas abaixo." (N = `countBelow`) e os botões Passar para
    «chefia», Remover tudo e Cancelar (research R7).

**Checkpoint**: a US3 funciona sozinha.

---

## Phase 6: User Story 4 - Mudar uma pessoa de chefia (Priority: P2)

**Goal**: mover uma pessoa, com a sua equipa, para outra chefia, sem ciclos.

**Independent Test**: quickstart.md, cenário 6.

- [X] T024 [US4] Em src/app/edits.spec.ts, acrescentar testes para:
  - `validBosses`: exclui a própria pessoa, a sua equipa e a chefia atual;
  - `applyEdits`: uma pessoa movida vai para o fim dos filhos do alvo, com a equipa;
  - um alvo que não existe deixa-a onde está, com aviso;
  - um alvo dentro da sua própria equipa (ciclo) é recusado, com aviso;
  - uma pessoa acrescentada e depois movida fica por baixo do novo alvo.
- [X] T025 [US4] Em src/app/edits.ts:
  - implementar `validBosses(root, id)`, conforme [data-model.md](data-model.md) "Funções puras";
  - estender o passo 3 do research R3 a pessoas **movidas** (`PersonEdit.parent` num id da base): verificar o ciclo
    com `descendantIds`, e, se falhar, deixar a pessoa onde está com o aviso
    `Mudança de chefia de "<nome>" não aplicada.`
- [X] T026 [US4] Em src/app/org.store.ts, implementar `movePerson(id, parentId)`: grava `people[id].parent` e fecha
  `editing`.
- [X] T027 [US4] Em src/app/tree-editor.ts, implementar o caso `'move'`: um `<select>` com `validBosses`, com o texto
  "Nome — Cargo", e Confirmar/Cancelar. Na raiz não há o botão (research R5).

**Checkpoint**: a US4 funciona sozinha.

---

## Phase 7: Recarregar o ficheiro, descarregar e descartar (FR-014 a FR-016)

- [X] T028 Em src/app/org.store.spec.ts, acrescentar testes:
  - depois de editar (um campo, uma pessoa acrescentada, uma removida), voltar a carregar o mesmo ficheiro com
    `load(text, 'a.json')` mantém as edições aplicadas;
  - `discardEdits()` volta à base e limpa os `editWarnings`;
  - carregar o resultado de `exportJson(store.root())` com o mesmo nome dá a mesma árvore (idempotência).
- [X] T029 Em src/app/org.store.ts, implementar `discardEdits()` (os `edits` ficam `undefined` na empresa vista e
  `editing` fecha).
- [X] T030 Em src/app/tree-editor.ts:
  - Descarregar cria um `Blob` com `exportJson(store.root()!)` e descarrega-o com `<a download="<empresa>.json">`
    ([contracts/storage-edits.md](contracts/storage-edits.md), "ficheiro descarregado");
  - Descartar edições pede um `confirm()` e chama `store.discardEdits()`. Fica inativo se a empresa não tiver edições.

---

## Phase 8: Polish & Cross-Cutting

- [X] T031 [P] Criar src/app/tree-editor.spec.ts com um smoke test: com o modo de edição ligado e uma pessoa
  selecionada, a barra mostra os botões. Na raiz, Remover e Mudar chefia não estão disponíveis.
- [X] T032 Correr `npx prettier --write` em todos os ficheiros alterados e criados (src/app/*.ts, src/app/app.html,
  .specify/memory/constitution.md).
- [X] T033 Correr `npx ng test --watch=false` a partir de `C:\repos\Organograma-app` e `npx ng build`. Os dois têm de
  passar.
- [X] T034 Seguir os 10 cenários de specs/008-tree-edit-panel/quickstart.md na aplicação a correr e confirmar o
  resultado esperado de cada um.

---

## Phase 9: Pedido de alteração — edição no painel direito

- [X] T035 Mover a UI de edição de src/app/tree-editor.ts para src/app/detail-panel.ts: em modo de edição, ações da pessoa
  no topo do painel; Editar/Acrescentar tornam os campos visíveis em inputs no próprio sítio; ao guardar o painel volta
  à leitura (research R5, revisto). Apagar src/app/tree-editor.ts e src/app/tree-editor.spec.ts.
- [X] T036 Em src/app/app.html e src/app/app.ts, pôr Categoria (`prompt()`), Descarregar e Descartar no cabeçalho, ao lado
  do toggle; em src/app/org.store.ts, `select` e `closeDetail` pedem confirmação com uma edição aberta.
- [X] T037 Criar src/app/detail-panel.spec.ts (smoke test: só leitura fora do modo; raiz sem Remover/Mudar chefia; editar
  o cargo no sítio e guardar mostra o valor novo) e atualizar spec (FR-001), research R5, plan, quickstart e a
  constituição.

- [X] T038 Retirar o modo de edição: apagar o toggle de src/app/app.html e `editMode`/`setEditMode` de
  src/app/org.store.ts; os botões de src/app/detail-panel.ts e as ações da organização no cabeçalho ficam sempre
  visíveis. Atualizar src/app/detail-panel.spec.ts, spec (FR-004), research R8, data-model e quickstart.

## Dependencies & Execution Order

- **Fase 1** (T001), depois a **fase 2** (T002–T010). As duas bloqueiam todas as stories.
- **Stories**: a US1, a US2, a US3 e a US4 dependem só da fase 2. Todas mexem em `edits.ts`, `edits.spec.ts`,
  `org.store.ts` e `tree-editor.ts`, por isso fazem-se **uma de cada vez**, pela ordem de prioridade: US1 → US2 → US3
  → US4.
- Dentro de cada story: testes → `edits.ts` → `org.store.ts` → `tree-editor.ts`.
- **Fase 7** depois de pelo menos uma story (os testes usam edições da US1 à US3).
- **Fase 8** no fim. O T031 pode ser feito em paralelo com o T032 e o T033, porque é um ficheiro novo.

## Parallel Example

```text
# Fase 2 (depois do T002):
T003 + T004 (edits.ts, sequenciais)   ‖   T008 (json-loader.ts)   ‖   T010 (app.html/app.ts, depois do T009)
# Fase 8:
T031 (tree-editor.spec.ts)   ‖   T032
```

O paralelismo é limitado: as stories partilham ficheiros de propósito, porque toda a lógica fica num sítio, para ser
testável.

## Implementation Strategy

1. Fases 1 e 2: a constituição, o modelo, a persistência, o store e a estrutura da UI.
2. **MVP = US1** (acrescentar pessoas): validar com os cenários 2 e 7 do quickstart.
3. US2 (corrigir dados), depois US3 (remover), depois US4 (mudar chefia), com um checkpoint em cada uma.
4. Fase 7 (recarregar, descarregar, descartar), depois a fase 8 (smoke test, Prettier, testes, build e quickstart
   completo).
