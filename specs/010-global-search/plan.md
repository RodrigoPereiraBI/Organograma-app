# Implementation Plan: Pesquisa global entre organizações

**Branch**: `010-global-search` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/010-global-search/spec.md`

## Summary

A pesquisa em todas as organizações já existe (feature 004: `otherMatches` e a secção "Noutras empresas"). Esta
feature acrescenta:

- **Resultados de organização**: `companyMatches(companies, q)`, pura, devolve as empresas cujo nome contém o texto.
  Aparecem primeiro, numa secção "Empresas". Escolher uma abre-a e limpa a pesquisa (research R2).
- **Âmbito**: um signal `searchScope` (`'all' | 'current'`) no `OrgStore`, guardado em `localStorage`, como as outras
  preferências. Um `<select>` junto ao campo de pesquisa. Com `'current'`, as duas secções de fora não aparecem.
- **Abrir um resultado**: um método `openResult(company, id?)` no store substitui o `openOther` da árvore. Limpa o
  filtro de categoria se ele esconder a empresa, troca de empresa e só seleciona se a troca aconteceu (R3).
- **Centrar depois de abrir**: o diagrama centra o nó selecionado no fim da reconstrução; hoje a seleção chega
  antes de o diagrama novo existir e o nó não fica centrado (R1).
- **Mais de 50**: a árvore pede 51 resultados e, se vierem 51, mostra 50 e a nota "Há mais resultados; refine a
  pesquisa." (R4).

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2

**Primary Dependencies**: nenhuma nova

**Storage**: `localStorage['orgchart.scope']` (`'all'` ou `'current'`)

**Testing**: Vitest. `companyMatches` em `companies.spec.ts`; `searchScope` e `openResult` em `org.store.spec.ts`

**Target Platform**: browsers evergreen de desktop

**Project Type**: SPA frontend-only

**Performance Goals**: com 10 organizações de 200 pessoas, a pesquisa percorre ~2000 nós por tecla, bem abaixo de
um atraso percetível (SC-004). Já é o caso hoje.

**Constraints**: a árvore da organização aberta continua filtrada como hoje; os ids podem repetir-se entre empresas
(004 FR-008), por isso um resultado é sempre o par empresa + id.

**Scale/Scope**: sem ficheiros novos. Alterações em `companies.ts`, `org.store.ts`, `org-tree.ts`, `org-graph.ts`,
`app.html`/`app.ts` e nos testes.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Princípio                             | Verificação                                                                 | Estado |
| ------------------------------------- | --------------------------------------------------------------------------- | ------ |
| I. Angular moderno sem NgRx           | um signal e um método no `OrgStore`; `computed` na árvore                   | ✅     |
| II. Frontend-only, persistência local | `localStorage`; um valor desconhecido conta como `'all'`                    | ✅     |
| III. Fonte única                      | a pesquisa lê a vista editada (`applyEdits`), como hoje; os dados não mudam | ✅     |
| IV. Grafo só de leitura               | o diagrama só centra o nó selecionado                                       | ✅     |
| V. Dependências justificadas          | nenhuma nova                                                                | ✅     |
| VI. Testes na lógica pura             | `companyMatches`, âmbito e `openResult`                                     | ✅     |
| VII. Spec e plan antes de código      | este plan aguarda aprovação                                                 | ✅     |
| Restrição: Tailwind                   | o `<select>` e as secções usam utilities, como o filtro de categoria        | ✅     |

**Pós-design**: o mesmo resultado.

## Project Structure

### Documentation (this feature)

```text
specs/010-global-search/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md             # /speckit-tasks
```

Não há `contracts/`: o ficheiro e o formato guardado das organizações não mudam. A nova chave de `localStorage`
está descrita em [data-model.md](data-model.md).

### Source Code (repository root)

```text
src/app/
├── companies.ts      # companyMatches (pura)
├── org.store.ts      # searchScope + persistência; openResult
├── org-tree.ts       # secção "Empresas"; âmbito; 51 → nota "Há mais"; usa openResult
├── org-graph.ts      # no fim da reconstrução, centra o nó selecionado
├── app.html / app.ts # <select> de âmbito junto à pesquisa; placeholder com "empresa"
└── *.spec.ts         # testes acima
```

**Structure Decision**: a correspondência fica em `companies.ts`, junto a `otherMatches`. A navegação passa para o
store, onde já estão `switchTo`, `select` e o filtro de categoria.

## Complexity Tracking

Nenhuma violação a justificar.
