# Implementation Plan: Edição da árvore no painel esquerdo

**Branch**: `008-tree-edit-panel` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/008-tree-edit-panel/spec.md`

## Summary

Cada empresa passa a guardar, além da base (`root`, tal como veio do ficheiro), as suas `edits`. São um registo por
pessoa (`fields`, `parent`, `removed`) mais a categoria. A árvore vista é sempre `applyEdits(root, edits)`, uma
função pura. Assim, voltar a carregar o ficheiro troca só a base e as edições continuam aplicadas (FR-014).
Acrescentar e mover são a mesma operação ("fica por baixo de X"), e ids de pessoa já presentes tornam o resultado
idempotente, o que permite descarregar e voltar a carregar.

O `OrgStore` passa `root` para `applied().root`, por isso a árvore, o diagrama, o breadcrumb, o detalhe e a pesquisa
não mudam. Com o modo de edição ligado, uma barra no topo do painel esquerdo age sobre a pessoa selecionada
(acrescentar, editar, mudar chefia, remover) e sobre a organização (categoria, descarregar, descartar). Cada ação
abre um formulário curto no mesmo sítio (`tree-editor.ts`). O diagrama continua só de leitura.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21.2

**Primary Dependencies**: nenhuma nova. O formulário usa inputs nativos e signals, sem `@angular/forms`. Os ids vêm de
`crypto.randomUUID()`.

**Storage**: `localStorage`, com a mesma chave da 004; cada empresa ganha `edits` opcional
([contracts/storage-edits.md](contracts/storage-edits.md))

**Testing**: Vitest:
- `edits.spec.ts` (novo): `applyEdits` em todas as regras do research R3, `validBosses`, `validateDraft`, a conversão
  do rascunho e `readEdits`;
- `companies.spec.ts`: o `upsert` mantém as edições e o `readStored` lê-as;
- `org.store.spec.ts`: acrescentar, remover, descartar e recarregar o ficheiro;
- um smoke test do `tree-editor`.

**Target Platform**: browsers evergreen de desktop

**Project Type**: SPA frontend-only

**Performance Goals**: `applyEdits` numa organização de 200 pessoas com dezenas de edições custa menos de 5 ms.
Corre em cada alteração, porque é um `computed` (SC-002: menos de 1 s até ao diagrama).

**Constraints**:
- uma edição inválida, guardada ou vinda de um ficheiro novo, nunca impede a organização de abrir: dá um aviso e não
  se perde (FR-014);
- não há ciclos (FR-003);
- o modo de edição não é guardado.

**Scale/Scope**: 3 ficheiros novos (`edits.ts`, `edits.spec.ts`, `tree-editor.ts`). Alterações em `companies.ts`,
`org.store.ts`, `app.html`, `app.ts` (o toggle), `json-loader.ts` (os avisos das edições), nos testes e na
constituição.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Princípio / restrição                    | Verificação                                                                                                     | Estado                 |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------- |
| I. Angular moderno sem NgRx              | signals e `computed` no `OrgStore`; o rascunho do formulário vive em signals locais                              | ✅                     |
| II. Frontend-only, persistência local    | as edições ficam no `localStorage` e são validadas ao ler (`readEdits`); descarregar é local (um `Blob`)          | ✅                     |
| III. JSON como fonte única               | **vai mais longe:** a fonte passa a ser o JSON carregado mais as edições guardadas; as vistas derivam de `applyEdits` | ⚠️ emenda (R12)        |
| IV. Grafo só de leitura                  | sem controlos no diagrama; a edição está toda no painel esquerdo                                                 | ✅                     |
| V. Dependências justificadas             | nenhuma nova                                                                                                    | ✅                     |
| VI. Testes na lógica pura                | `edits.spec.ts` cobre o algoritmo inteiro; um smoke test do componente                                          | ✅                     |
| VII. Spec e plan antes de código         | este plan aguarda aprovação                                                                                     | ✅                     |
| Restrição: "Fora de âmbito na v1: edição" | **viola.** A spec é uma feature de edição                                                                        | ⚠️ emenda (R12)        |
| Restrição: Tailwind                      | o `tree-editor` usa utilitários; só se usa CSS próprio para overrides do Material, com comentário                | ✅                     |

**Pós-design**: o mesmo resultado. As duas marcas ⚠️ resolvem-se com a emenda da primeira task. A constituição passa
para a **v2.2.0** (MINOR: alarga o princípio III e retira a edição de "fora de âmbito", sem remover nenhum princípio).

## Project Structure

### Documentation (this feature)

```text
specs/008-tree-edit-panel/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/storage-edits.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
.specify/memory/constitution.md   # emenda v2.2.0 (research R12)
src/app/
├── edits.ts            # NOVO (puro): PersonEdit, CompanyEdits, applyEdits, descendantIds, validBosses,
│                       #   validateDraft, draftFromNode, fieldsFromDraft, readEdits, exportJson
├── edits.spec.ts       # NOVO
├── companies.ts        # Company.edits; o upsert mantém os edits; o readStored chama readEdits
├── org.store.ts        # applied/root/editWarnings; editMode, editing; addPerson, savePerson, movePerson,
│                       #   removePerson, setCategory, discardEdits; confirmação ao mudar de empresa
├── tree-editor.ts      # NOVO: barra de edição + formulários (add/edit/move/remove/category), descarregar
├── app.html / app.ts   # toggle "Modo de edição" no cabeçalho; <app-tree-editor> no topo do <aside>
└── json-loader.ts      # lista de avisos = warnings + editWarnings
```

**Structure Decision**: todas as regras de edição (aplicar, validar, chefias válidas, ler o que está guardado) ficam
num ficheiro puro novo, `edits.ts`, testável sem Angular. Este padrão é o mesmo de `companies.ts` na 004. O store só
grava as edições e expõe a árvore aplicada. Um único componente novo tem toda a UI de edição, por isso `org-tree.ts`
e o diagrama não mudam.

## Complexity Tracking

| Violation                                    | Why Needed                                                                                    | Simpler Alternative Rejected Because                                                                   |
| -------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Edições guardadas à parte da base (III)      | A clarificação 2B pede que as edições sobrevivam a voltar a carregar o ficheiro               | Editar a árvore guardada diretamente perde as edições na próxima carga                                 |
| Edição em âmbito (restrição v1)              | É o objetivo da feature                                                                       | Continuar a editar o JSON à mão é o problema que a spec resolve                                        |
| `applyEdits` com regras de falha por tipo    | O FR-014 define o que acontece a cada tipo de edição quando o ficheiro muda                    | Descartar as edições que não se aplicam perderia trabalho, contra o "volta a ser tentada" do FR-014    |
