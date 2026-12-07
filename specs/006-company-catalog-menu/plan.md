# Implementation Plan: Menu de empresas pré-definidas

**Branch**: `006-company-catalog-menu` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-company-catalog-menu/spec.md`

## Summary

A aplicação passa a trazer um catálogo de empresas: `public/companies/catalog.json` lista os nomes e os ficheiros,
que ficam na mesma pasta. O `OrgStore` lê o catálogo ao arrancar e só obtém o ficheiro de cada empresa quando ela
é escolhida. As empresas do utilizador (feature 004) continuam guardadas como antes e sobrepõem-se às do catálogo
com o mesmo nome. O `<select>` do topo é substituído por um campo "Empresa" com `mat-autocomplete`: mostra a
empresa vista, abre a lista de todas, filtra sem maiúsculas nem acentos e funciona com teclado e toque. A última
empresa vista fica guardada. O botão "Carregar exemplo" sai, porque o exemplo passa a estar no catálogo.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2

**Primary Dependencies**: nenhuma nova (`MatAutocompleteModule` e `MatInputModule` fazem parte do Angular
Material instalado); Tailwind CSS 4 para os estilos (constituição v2.1.0)

**Storage**: `localStorage`: as empresas do utilizador (sem mudanças) e o nome da empresa vista
(`orgchart.current`). O catálogo não é guardado

**Testing**: Vitest. Lógica pura nova em `catalog.ts` (`parseCatalog`, `menuEntries`, `filterNames`, `mergeAll`)
e testes do store para `open`, sobreposição e `remove` com `fetch` simulado

**Target Platform**: browsers evergreen; o menu também em ecrãs pequenos com toque (≥ 360px)

**Project Type**: SPA frontend-only, ficheiros estáticos

**Performance Goals**: 100 empresas no catálogo: abrir o menu e filtrar sem demora visível (< 100 ms); arrancar
só obtém `catalog.json` e a empresa vista (SC-001, SC-002)

**Constraints**: os dados do catálogo são input validado como qualquer outro (FR-012); uma empresa do catálogo
inválida não afeta as outras (SC-005); nada sai do browser além de pedir ficheiros estáticos à própria origem

**Scale/Scope**: 1 ficheiro novo de lógica e testes, 1 ficheiro de catálogo; alterações em `org.store.ts`,
`app.html`/`app.ts`, `json-loader.ts`, na pasta `public/` e na constituição (PATCH)

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Princípio                        | Verificação                                                                                                                                                        | Estado        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- |
| I. Angular moderno sem NgRx      | novos signals e `computed` no `OrgStore`                                                                                                                           | ✅            |
| II. Frontend-only                | ficheiros estáticos da própria aplicação, sem backend. O princípio enumera as entradas de JSON e não inclui o catálogo → emenda PATCH (R8)                         | ✅ com emenda |
| III. JSON como fonte única       | as empresas obtidas são a fonte; `all`, `menu` e `root` são derivados. Os ficheiros do catálogo são validados com `parseInput`; uma falha não muda a empresa vista | ✅            |
| IV. Grafo só de leitura          | não é afetado                                                                                                                                                      | ✅            |
| V. Dependências justificadas     | nenhuma nova                                                                                                                                                       | ✅            |
| VI. Testes na lógica pura        | `catalog.spec.ts` e testes do store                                                                                                                                | ✅            |
| VII. Spec e plan antes de código | este plan aguarda aprovação                                                                                                                                        | ✅            |
| Restrições: Tailwind             | o campo e o painel com classes Tailwind; overrides do `mat-autocomplete`/`mat-form-field` só em CSS de componente, comentados                                      | ✅            |

**Pós-design**: o mesmo resultado. A task de emenda passa a constituição para a v2.1.1 (PATCH: o princípio II
passa a citar o catálogo em `public/companies/` em vez do exemplo em `public/examples/`).

**Mais simples possível, assinalado**: não se pesquisa em empresas do catálogo ainda não abertas (R2); não há
interface para gerir o catálogo; o menu não é um ecrã próprio no telemóvel (fica para a feature de mobile).

## Project Structure

### Documentation (this feature)

```text
specs/006-company-catalog-menu/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/catalog.md
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
public/
├── companies/
│   ├── catalog.json        # NOVO: [{ name, file }]
│   └── exemplo.json        # MOVIDO de public/examples/sample-org.json
└── examples/               # REMOVIDO
src/app/
├── catalog.ts              # NOVO (puro): CatalogEntry, MenuEntry, parseCatalog, menuEntries, filterNames, mergeAll
├── catalog.spec.ts         # NOVO
├── org.store.ts            # catalog, fetched, all, menu, current guardado; open(name); remove ajustado;
│                           #   root e otherMatches passam a usar all
├── org.store.spec.ts       # + open, sobreposição, remove de uma que tapava o catálogo
├── company-menu.ts         # NOVO: campo "Empresa" com mat-autocomplete (Tailwind)
├── app.html / app.ts       # o <select> dá lugar a <app-company-menu>; botão remover só para empresas do utilizador
├── json-loader.ts          # sai "Carregar exemplo"
└── org-tree.ts             # "Noutras empresas" usa store.all()
.specify/memory/constitution.md   # v2.1.1
```

**Structure Decision**: a mesma SPA. A lógica nova fica em `catalog.ts`, pura e testada; o componente do menu é
pequeno e isolado para a feature de mobile o poder reutilizar.

## Complexity Tracking

Sem violações a justificar.
