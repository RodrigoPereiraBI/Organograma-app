# Implementation Plan: Novos campos de dados (categoria, telefone, email)

**Branch**: `007-new-data-fields` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-new-data-fields/spec.md`

## Summary

O `OrgNode` ganha três campos opcionais: `phone`, `email` e `category`. Do `category` só conta o da raiz, que é
a categoria da empresa. `validateOrg` verifica que os três são texto. Um email com formato inválido gera um aviso
(`emailWarnings`, junto aos avisos que o `parseInput` já devolve) e o painel não o mostra. Os dados não são
alterados.

O painel de detalhe mostra "Email" e "Telefone" só quando existem, com as ligações `mailto:`/`tel:` do
`infoHref` que já existe.

O seletor de empresas, um `<select>` nativo, agrupa as empresas em `<optgroup>` por categoria e ganha um filtro
"Categoria". Os dois só aparecem quando alguma empresa tem categoria.

A categoria é derivada do `root`, por isso nem `Company` nem o formato do `localStorage` mudam.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2

**Primary Dependencies**: nenhuma nova

**Storage**: `localStorage`, com o formato da 004 sem alterações. Os campos novos vão dentro do `root`, que já é
guardado.

**Testing**: Vitest, nos casos novos de `org.spec.ts` (tipos, `isEmail`, `emailWarnings`) e `companies.spec.ts`
(`categoryOf`, `groupByCategory`, `filterGroups`)

**Target Platform**: browsers evergreen de desktop

**Project Type**: SPA frontend-only

**Performance Goals**: agrupar 20 a 50 empresas é desprezável. `emailWarnings` percorre a árvore uma vez por
carregamento.

**Constraints**: os ficheiros e os dados guardados de antes carregam sem erros nem avisos novos (FR-007,
SC-002).

**Scale/Scope**: sem ficheiros novos de código. Alterações em `org.ts`, `companies.ts`, `org.store.ts`,
`detail-panel.ts`, `app.html`, nos testes e em `public/examples/sample-org.json`.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Princípio                        | Verificação                                                                                                     | Estado |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------ |
| I. Angular moderno sem NgRx      | um signal (`categoryFilter`) e `computed` no `OrgStore`                                                         | ✅     |
| II. Frontend-only, persistência local | nada sai do browser; o que está guardado continua a ser validado com `validateOrg`                         | ✅     |
| III. JSON como fonte única       | a categoria é derivada do `root`; o email inválido é escondido na vista, não apagado dos dados                  | ✅     |
| IV. Grafo só de leitura          | não é afetado                                                                                                   | ✅     |
| V. Dependências justificadas     | nenhuma nova; agrupar usa o `<optgroup>` nativo                                                                 | ✅     |
| VI. Testes na lógica pura        | validação, `isEmail`, `emailWarnings`, grupos e filtro com testes Vitest                                         | ✅     |
| VII. Spec e plan antes de código | este plan aguarda aprovação                                                                                      | ✅     |
| Restrições: Tailwind             | as alterações em `app.html` e no `detail-panel.ts` usam utilitários                                              | ✅     |
| Restrições: sem edição na v1     | os campos só se leem do ficheiro; a edição fica para a 005 (clarificação 2026-12-10)                             | ✅     |

**Pós-design**: o mesmo resultado. Não é preciso emendar a constituição.

## Project Structure

### Documentation (this feature)

```text
specs/007-new-data-fields/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/org-json.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/app/
├── org.ts               # OrgNode + phone/email/category; validateOrg verifica os tipos;
│                        #   isEmail (regex que sai do infoHref); emailWarnings; parseInput junta os avisos
├── org.spec.ts          # casos novos
├── companies.ts         # categoryOf, groupByCategory, filterGroups
├── companies.spec.ts    # casos novos
├── org.store.ts         # categoryFilter, groups, hasCategories, visibleGroups, setCategoryFilter
├── detail-panel.ts      # bloco "Contactos" (Email/Telefone) só quando há valores válidos
└── app.html             # <optgroup> por categoria + <select> do filtro, ambos só com hasCategories
public/examples/sample-org.json   # categoria na raiz e contactos em algumas pessoas
```

**Structure Decision**: as regras (validação, aviso, grupos, filtro) ficam nos ficheiros puros que já existem
(`org.ts`, `companies.ts`), testáveis sem Angular. O store só as liga a signals e as vistas só leem. Não há
componentes nem ficheiros novos.

## Complexity Tracking

Nenhuma violação a justificar.
