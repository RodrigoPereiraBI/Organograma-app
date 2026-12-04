# Implementation Plan: Várias empresas ao mesmo tempo

**Branch**: `004-multi-company` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-multi-company/spec.md`

## Summary

O `OrgStore` passa de uma árvore para uma lista de empresas (`companies`, cada uma com `name` e `root`) e o nome
da empresa vista (`current`). `root` deixa de ser um signal escrito e passa a `computed` da empresa vista. Assim,
a árvore, o breadcrumb, o diagrama e o detalhe não mudam. Um seletor (`mat-select`) no topo escolhe a empresa e
tem um botão para a remover. A pesquisa filtra a empresa vista como hoje; uma lista "Noutras empresas" mostra os
resultados das outras, e um clique muda de empresa e seleciona a pessoa. A lista de empresas é guardada no
`localStorage` e validada de novo ao arrancar.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2

**Primary Dependencies**: nenhuma nova (`MatSelectModule` já faz parte do Angular Material instalado)

**Storage**: `localStorage` do browser, uma chave com a lista de empresas já convertidas (contracts/storage.md)

**Testing**: Vitest. Lógica pura nova em `companies.ts` (upsert por nome, nome a partir do ficheiro, leitura
validada do armazenamento, pesquisa noutras empresas) e um teste do store com `localStorage` do jsdom

**Target Platform**: browsers evergreen de desktop

**Project Type**: SPA frontend-only

**Performance Goals**: 10 empresas × 200 pessoas: mudar de empresa e pesquisar em < 1 s (SC-002). Escrever 2000
pessoas no `localStorage` (≈ 300 kB) custa poucos ms

**Constraints**: um carregamento ou um arranque com dados inválidos nunca altera as outras empresas. O
`localStorage` tem cerca de 5 MB por origem; se encher, a empresa fica só na sessão, com aviso (FR-012)

**Scale/Scope**: 1 ficheiro novo de lógica e testes. Alterações em `org.store.ts`, `json-loader.ts`, `app.html`,
`org-tree.ts` (lista "Noutras empresas") e na constituição

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Princípio                             | Verificação                                                                                                                                       | Estado                |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| I. Angular moderno sem NgRx           | signals no `OrgStore`; a persistência é um `effect`                                                                                               | ✅                    |
| II. Frontend-only, "sem persistência" | **viola.** A spec (FR-009, clarificação 2B) pede para guardar no browser                                                                          | ⚠️ justificado abaixo |
| III. JSON como fonte única            | as empresas carregadas são a fonte; `root` é derivado. O `localStorage` é uma cópia escrita a partir delas e lida só no arranque, sempre validada | ✅                    |
| IV. Grafo só de leitura               | não é afetado                                                                                                                                     | ✅                    |
| V. Dependências justificadas          | nenhuma nova                                                                                                                                      | ✅                    |
| VI. Testes na lógica pura             | `companies.spec.ts`                                                                                                                               | ✅                    |
| VII. Spec e plan antes de código      | este plan aguarda aprovação                                                                                                                       | ✅                    |

**Pós-design**: o mesmo resultado. A violação do princípio II resolve-se com a emenda da task T001: a
constituição passa para a v2.0.0 (MAJOR, porque redefine um princípio). O princípio II passa a dizer "sem backend
nem autenticação; persistência só local, no browser do utilizador".

## Project Structure

### Documentation (this feature)

```text
specs/004-multi-company/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/storage.md
└── tasks.md
```

### Source Code (repository root)

```text
src/app/
├── companies.ts       # NOVO (puro): Company, upsert, companyName, readStored, otherMatches
├── companies.spec.ts  # NOVO
├── org.store.ts       # companies + current; root vira computed; load(text, fileName?); remove; switchTo;
│                      #   effect que guarda; leitura validada no arranque
├── json-loader.ts     # passa o nome do ficheiro a load()
├── org-tree.ts        # lista "Noutras empresas" quando há pesquisa
└── app.html / app.ts  # seletor de empresa + botão remover
```

**Structure Decision**: as regras de empresas (substituir pelo nome, ler o armazenamento, pesquisar nas outras)
ficam num ficheiro puro próprio, testável sem Angular. O store só junta signals e persistência. As vistas da
001–003 continuam a ler `store.root()` e não mudam.

## Complexity Tracking

| Violation                         | Why Needed                                                                                                    | Simpler Alternative Rejected Because                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Persistência local (princípio II) | Com várias empresas, voltar a carregar todos os ficheiros em cada sessão é o maior incómodo (clarificação 2B) | Sem persistência: escolhida contra pelo utilizador. Guardar num servidor: contra o princípio II (sem backend) |
