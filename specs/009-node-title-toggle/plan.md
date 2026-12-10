# Implementation Plan: Título do nó: nome ou cargo

**Branch**: `009-node-title-toggle` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/009-node-title-toggle/spec.md`

## Summary

Uma preferência `titleBy` (`'name' | 'role'`) no `OrgStore`, guardada no `localStorage`, como o "Empilhar
subordinados". A função pura `titleOf(n, mode)` decide o título e o texto secundário; se não houver cargo, o título é o
nome.

O diagrama usa-a no `toElements`. Quando o modo muda, só troca as imagens dos nós, sem refazer o layout, por isso o
zoom e a posição ficam iguais. A árvore usa a mesma função nos dois `<span>` de cada linha. O controlo é um
`mat-button-toggle-group` "Nome | Cargo", junto aos botões do diagrama.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2

**Primary Dependencies**: nenhuma nova. O `MatButtonToggleModule` faz parte do Angular Material, que já está instalado.

**Storage**: `localStorage['orgchart.title']` (`'name'` ou `'role'`)

**Testing**: Vitest. `titleOf` em `org.spec.ts`, a mudança do `nodeCard` em `node-card.spec.ts`, e a persistência de
`titleBy` em `org.store.spec.ts`

**Target Platform**: browsers evergreen de desktop

**Project Type**: SPA frontend-only

**Performance Goals**: trocar o modo numa organização de 200 pessoas gera 200 SVGs pequenos, em muito menos de 1 s
(SC-001).

**Constraints**: mudar o modo não altera o zoom, a posição, a seleção nem a pesquisa (FR-008).

**Scale/Scope**: sem ficheiros novos. Alterações em `org.ts`, `node-card.ts`, `org.store.ts`, `org-graph.ts`,
`org-tree.ts` e nos testes.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Princípio                         | Verificação                                                                        | Estado |
| --------------------------------- | ---------------------------------------------------------------------------------- | ------ |
| I. Angular moderno sem NgRx       | um signal no `OrgStore` e um `effect` para guardar                                 | ✅     |
| II. Frontend-only, persistência local | `localStorage`; um valor desconhecido conta como `'name'`                      | ✅     |
| III. Fonte única                  | o título é derivado do nó (`titleOf`); os dados não mudam                          | ✅     |
| IV. Grafo só de leitura           | só muda a imagem das caixas; não se arrastam nem editam nós                        | ✅     |
| V. Dependências justificadas      | nenhuma nova (Material já instalado)                                               | ✅     |
| VI. Testes na lógica pura         | `titleOf`, `nodeCard` e a persistência                                             | ✅     |
| VII. Spec e plan antes de código  | este plan aguarda aprovação                                                        | ✅     |
| Restrição: Tailwind               | o toggle segue o estilo dos botões do diagrama (CSS próprio já justificado nesse componente) | ✅     |

**Pós-design**: o mesmo resultado.

## Project Structure

### Documentation (this feature)

```text
specs/009-node-title-toggle/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md             # /speckit-tasks
```

Não há `contracts/`: a feature não muda nenhuma interface externa (nem o ficheiro, nem o formato guardado das
organizações).

### Source Code (repository root)

```text
src/app/
├── org.ts            # titleOf; toElements(root, mode)
├── node-card.ts      # nodeCard(title, sub, avatarName)
├── org.store.ts      # titleBy + persistência
├── org-graph.ts      # toggle "Nome | Cargo"; effect que troca as imagens; rebuild lê o modo untracked
├── org-tree.ts       # os dois spans de cada linha usam titleOf
└── *.spec.ts         # testes acima
```

**Structure Decision**: a regra fica em `org.ts`, que é puro. O store guarda a preferência, e as duas vistas só a leem.

## Complexity Tracking

Nenhuma violação a justificar.
