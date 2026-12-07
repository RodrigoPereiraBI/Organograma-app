# Implementation Plan: Acrescentar informação às pessoas (contactos, clientes, …)

**Branch**: `005-person-info-edit` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/005-person-info-edit/spec.md`

## Summary

A informação acrescentada é guardada como **alterações por pessoa** (`edits`), separadas da árvore que veio do
ficheiro: clientes e contactos acrescentados e retirados, e campos livres definidos e apagados. A árvore vista é
sempre `applyEdits(base, edits)`. Por isso, carregar uma nova versão do ficheiro troca só a base, e as alterações
voltam a aplicar-se às pessoas que continuam a existir (FR-010).

- **Funções puras:** `diffPerson` e `applyEdit`, testadas.
- **Formato aninhado:** ganha o campo opcional `contacts`.
- **Painel de detalhe:** mostra os contactos como ligações e tem um modo "Editar" com Guardar e Cancelar.
- **Exportar:** um botão no cabeçalho descarrega a empresa vista já com as alterações aplicadas.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2

**Primary Dependencies**: nenhuma nova. O formulário usa inputs simples com signals, sem `@angular/forms`.

**Storage**: o `localStorage` da 004, na mesma chave `orgchart.companies.v1`. Cada empresa ganha o campo opcional
`edits` (contracts/storage-edits.md); os dados guardados antes continuam válidos.

**Testing**: Vitest.
- `person-edit.spec.ts`: diff e aplicação, fusão com uma base nova, validação, idempotência do export.
- Mais casos em `companies.spec.ts`, `org.spec.ts` e `org.store.spec.ts`.

**Target Platform**: browsers evergreen de desktop

**Project Type**: SPA frontend-only

**Performance Goals**: aplicar as alterações a 2000 pessoas em menos de 50 ms. É uma passagem pela árvore, só
quando muda a base ou as alterações.

**Constraints**:
- Nome, cargo e hierarquia não são editáveis (FR-008).
- A raiz virtual `__org__` não é editável.
- Um ficheiro exportado e carregado de novo dá a mesma empresa (FR-014).

**Scale/Scope**:
- 2 ficheiros novos de lógica e testes e 1 componente novo (o formulário).
- Alterações em `org.ts`, `companies.ts`, `org.store.ts`, `detail-panel.ts`, `app.html` e na constituição.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Verificação | Estado |
|---|---|---|
| I. Angular moderno sem NgRx | estado com signals no `OrgStore`, e o rascunho do formulário em signals locais | ✅ |
| II. Frontend-only, persistência só local | as alterações ficam no `localStorage` e são validadas ao ler | ✅ |
| III. Fonte única de verdade | cada empresa é `base + edits`, e as vistas derivam de `root = applyEdits(...)`. Não há cópias divergentes | ✅ |
| IV. Grafo só de leitura | edita-se no painel; o diagrama não muda (FR-012) e a hierarquia não é editável | ✅ |
| V. Dependências justificadas | nenhuma | ✅ |
| VI. Testes na lógica pura | `person-edit.spec.ts` e mais casos nos specs que já existem | ✅ |
| VII. Spec e plan antes de código | este plan aguarda aprovação | ✅ |
| Restrições técnicas: "fora de âmbito na v1: edição, … exportação" | **viola** (FR-001 a FR-006 e FR-013) | ⚠️ justificado abaixo |

**Pós-design**: o mesmo resultado. A emenda da task T001 passa a constituição para a v2.2.0 (MINOR, porque muda
uma restrição sem redefinir princípios):
- deixa de estar fora de âmbito a edição da **informação** das pessoas (contactos, clientes e campos livres) e a
  exportação JSON;
- continuam fora de âmbito a edição da hierarquia, de nomes e de cargos, e o virtual scroll.

## Project Structure

### Documentation (this feature)

```text
specs/005-person-info-edit/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── org-json-contacts.md   # campo contacts no formato aninhado e no export
│   └── storage-edits.md       # campo edits no armazenamento da 004
└── tasks.md
```

### Source Code (repository root)

```text
src/app/
├── person-edit.ts       # NOVO (puro): Contact, PersonEdit, diffPerson, applyEdit, applyEdits,
│                        #   validateDraft, contactHref
├── person-edit.spec.ts  # NOVO
├── person-form.ts       # NOVO: formulário de edição (contactos, clientes, campos livres)
├── org.ts               # OrgNode.contacts?; validateOrg aceita contacts
├── companies.ts         # Company.edits?; upsert mantém edits; readStored valida edits
├── org.store.ts         # root = applyEdits(...); saveEdit(id, draft); exportCurrent()
├── detail-panel.ts      # mostra os contactos (mailto/tel); botão Editar → <app-person-form>
└── app.html / app.ts    # botão "Descarregar empresa"
```

**Structure Decision**:
- **Lógica:** fica toda em `person-edit.ts`. A fusão com uma base nova é a parte delicada e tem de ser testável sem
  Angular.
- **Formulário:** é um componente próprio, para o `detail-panel` continuar a ser só de leitura.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Edição e exportação dentro do âmbito | Pedido direto do utilizador (contactos e clientes sem mexer no ficheiro) e clarificações 1A e 2A | Editar o JSON à mão: não serve para o draw.io e dá erros. Sem exportar: a informação ficaria presa no browser |
| Alterações guardadas à parte da base (não editar a árvore diretamente) | Para não se perderem ao recarregar o ficheiro de origem (FR-010, clarificação 1A) | Editar a árvore guardada: a próxima versão do ficheiro substituía tudo |
