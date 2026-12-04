# Implementation Plan: Importar o export JSON do draw.io

**Branch**: `003-drawio-import` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-drawio-import/spec.md`

## Summary

Um conversor puro `fromDrawio(doc) → { root: OrgNode, warnings: string[] }` transforma `pages[0].cells` (caixas e
setas) na árvore aninhada da feature 001. Depois, a validação que já existe corre sobre essa árvore. O `OrgStore`
deteta o formato (`pages` como lista), passa a ter um signal `warnings` e mostra os avisos no loader. O resto da
app não muda.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2

**Primary Dependencies**: nenhuma nova

**Storage**: N/A

**Testing**: Vitest (`drawio.spec.ts`, com o exemplo real como fixture)

**Target Platform**: browsers evergreen de desktop

**Project Type**: SPA frontend-only

**Performance Goals**: 500 caixas em < 1 s. O conversor é O(caixas + setas), com uma passagem extra para os ciclos.

**Constraints**: uma falha nunca substitui a árvore. O formato aninhado continua a funcionar sem mudanças.

**Scale/Scope**: 1 ficheiro novo de lógica, 1 de testes e pequenas alterações em `org.ts`, `org.store.ts` e
`json-loader.ts`

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Princípio                                                                | Verificação                                                                                                     | Estado                |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | --------------------- |
| I. Angular moderno sem NgRx                                              | só signals no `OrgStore` (`warnings`)                                                                           | ✅                    |
| II. Frontend-only                                                        | conversão no browser                                                                                            | ✅                    |
| III. JSON como fonte única                                               | o export é convertido uma vez para `root`, e as vistas continuam a derivar de `root`. Uma falha não altera nada | ✅                    |
| IV. Grafo só de leitura                                                  | não é afetado                                                                                                   | ✅                    |
| V. Dependências justificadas                                             | nenhuma                                                                                                         | ✅                    |
| VI. Testes na lógica pura                                                | `drawio.spec.ts` cobre a conversão, os avisos, os erros e o exemplo real                                        | ✅                    |
| VII. Spec e plan antes de código                                         | este plan aguarda aprovação                                                                                     | ✅                    |
| Restrições técnicas: "Fora de âmbito na v1: … formato plano `managerId`" | **viola.** O draw.io é um formato plano                                                                         | ⚠️ justificado abaixo |

**Pós-design**: o mesmo resultado. A violação fica resolvida com a emenda da task T001 (constituição v1.1.0).

## Project Structure

### Documentation (this feature)

```text
specs/003-drawio-import/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/drawio-json.md
└── tasks.md
```

### Source Code (repository root)

```text
src/app/
├── drawio.ts          # NOVO: isDrawio(doc), fromDrawio(doc) → { root, warnings } (puro)
├── drawio.spec.ts     # NOVO: casos do contrato e o exemplo real
├── org.ts             # parseOrg passa a parseInput(text) → { root, warnings }; validateOrg(data) extraída
├── org.store.ts       # + signal warnings; load() usa parseInput
└── json-loader.ts     # mostra os avisos (lista discreta, por baixo dos botões)
```

**Structure Decision**: o conversor fica num ficheiro próprio, porque tem regras próprias e testes com uma
fixture grande. `org.ts` só ganha a deteção do formato. Nenhum componente além do loader muda.

## Complexity Tracking

| Violation                                      | Why Needed                                            | Simpler Alternative Rejected Because                                                                         |
| ---------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Formato plano (draw.io) dentro do âmbito da v1 | É o formato real em que a equipa mantém o organograma | Converter à mão para o formato aninhado em cada atualização: dá erros e é exatamente o que a app deve evitar |
