# Implementation Plan: Visualização da árvore (estilo p360) e diagrama do organograma

**Branch**: `002-org-tree-graph-view` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-org-tree-graph-view/spec.md`, com as clarificações de 2026-12-04
(caixas só com nome e cargo; painel de detalhe que abre e fecha; campo `info`)

## Summary

A página tem a árvore à esquerda, sempre visível e com o aspeto do p360-app (linhas de 30 px, indentação de
40 px, barra de seleção `#0096ad`, painel flutuante ao passar o rato), e o diagrama Cytoscape na área principal.
O diagrama é só de leitura: caixas com nome e cargo, layout `breadthfirst`, zoom, pan, "Enquadrar" e esbatido
quando há pesquisa. Selecionar uma pessoa (no diagrama, na árvore ou no breadcrumb) **abre o painel de detalhe**
à direita, ao lado do diagrama. O painel fecha com ✕ e a seleção mantém-se. O painel mostra os clientes, o chefe,
os subordinados diretos clicáveis, o total da equipa e os pares do novo campo opcional `info` do JSON.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2 (standalone, signals, zoneless)

**Primary Dependencies**: Cytoscape 3.35 e `@types/cytoscape`, já instalados. Material e CDK 21.2. **Nenhuma nova.**

**Storage**: N/A

**Testing**: Vitest para `toElements`, `idsOf`, `countBelow` e a validação do `info`. O diagrama valida-se no
quickstart, porque o canvas não existe no jsdom (research R5).

**Target Platform**: browsers evergreen de desktop

**Project Type**: SPA frontend-only

**Performance Goals**: diagrama de 500 pessoas visível e enquadrado em < 2 s (SC-002). Sincronização
diagrama → árvore em < 0,5 s (SC-003).

**Constraints**: diagrama só de leitura. Sem posições guardadas. Uma só seleção. Fechar o painel não limpa a
seleção.

**Scale/Scope**: 1 componente novo (`org-graph.ts`). Mudanças em `org.ts` (+3 funções puras, validação do
`info`), `org.store.ts` (`detailOpen`), `org-tree.ts`, `breadcrumb.ts`, `detail-panel.ts` e no layout do `app`.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Princípio                        | Verificação                                                                                                     | Estado |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------ |
| I. Angular moderno sem NgRx      | `detailOpen` é mais um signal no `OrgStore`; efeitos sobre signals                                              | ✅     |
| II. Frontend-only                | sem alterações                                                                                                  | ✅     |
| III. JSON como fonte única       | o diagrama e o painel derivam de `root`/`filtered`/`selectedId`. O `info` vem do JSON e é validado na fronteira | ✅     |
| IV. Grafo só de leitura          | `autoungrabify`, `autounselectify`, sem box selection, sem posições guardadas (R2)                              | ✅     |
| V. Dependências justificadas     | nenhuma nova (`breadthfirst` em vez de dagre, R1; `@if` em vez de `mat-sidenav`, R7)                            | ✅     |
| VI. Testes na lógica pura        | `toElements`, `idsOf`, `countBelow` e a validação do `info` com Vitest                                          | ✅     |
| VII. Spec e plan antes de código | spec clarificada; o plan aguarda aprovação                                                                      | ✅     |
| Fronteira de confiança           | `info` validado (só texto) e renderizado por interpolação, nunca como HTML (R8)                                 | ✅     |

**Pós-design**: continua tudo ✅. Sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/002-org-tree-graph-view/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/org-json-info.md   # delta: campo info
└── tasks.md                     # /speckit-tasks
```

### Source Code (repository root)

```text
src/app/
├── org.ts           # + OrgNode.info, validação do info, toElements(root), idsOf(nodes), countBelow(node)
├── org.spec.ts      # + testes desses quatro
├── org.store.ts     # + detailOpen, closeDetail(); select() abre; load() fecha
├── org-graph.ts     # NOVO: Cytoscape só de leitura, "Enquadrar", effects de root/selectedId/filtered, tap → select, ResizeObserver
├── org-tree.ts      # aspeto p360 (30px, ellipsis), painel flutuante, "Sem dados disponíveis"
├── breadcrumb.ts    # + ícone (groups/person) por item
├── detail-panel.ts  # + ✕, subordinados diretos clicáveis, total abaixo, secção "Informação" (info)
├── app.html         # aside.tree | section.graph | @if (detailOpen) section.detail
└── app.css          # layout; árvore redimensionável (CSS resize)
specs/001-org-tree-search/contracts/org-json.md   # + linha do erro de info (fonte única do contrato)
```

**Structure Decision**: o diagrama é um único componente com o Cytoscape lá dentro, sem um service ou wrapper.
O estado aberto/fechado do painel fica no `OrgStore`, porque a árvore, o diagrama e o breadcrumb o abrem através
de `select()`. Não é preciso um service à parte.

## Complexity Tracking

Sem violações.
