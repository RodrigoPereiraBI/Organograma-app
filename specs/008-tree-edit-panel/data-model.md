# Data Model: Edição da árvore

## PersonEdit, em `src/app/edits.ts` (novo)

| Campo     | Tipo                                                                                                     | Regras                                                                                                                                                                                                                            |
| --------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fields`  | `Partial<{ name; role; phone; email: string; clients: string[]; info: Record<string,string> }>` opcional | Cada campo substitui o da base. `''`, `[]` ou `{}` = campo apagado. `name`, se presente, não é vazio. `email`, se não vazio, segue `isEmail` (007).                                                                               |
| `parent`  | `string` opcional                                                                                        | Chefia desejada (pessoa acrescentada ou movida).                                                                                                                                                                                  |
| `added`   | `true` opcional                                                                                          | A pessoa foi criada na aplicação; exige `parent` e `fields.name`. Sem isto, um `parent` é uma mudança de chefia de uma pessoa do ficheiro. Distingue "acrescentada" de "movida que saiu do ficheiro" (decidido na implementação). |
| `removed` | `'reassign' \| 'cascade'` opcional                                                                       | A pessoa é removida com esta escolha. Ignorado na raiz.                                                                                                                                                                           |

Um `PersonEdit` vazio é retirado.

## CompanyEdits

| Campo      | Tipo                         | Regras                                                                                   |
| ---------- | ---------------------------- | ---------------------------------------------------------------------------------------- |
| `people`   | `Record<string, PersonEdit>` | A chave é `OrgNode.id`. A ordem de inserção conta: é a ordem de aplicação (research R3). |
| `category` | `string` opcional            | Se estiver definida, substitui a categoria da raiz. `''` retira-a.                       |

## Company, em `src/app/companies.ts` (diferença face à 004)

| Campo   | Tipo                    | Regras                                                                                                              |
| ------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `edits` | `CompanyEdits` opcional | `upsert` com o mesmo nome **mantém** os `edits` e troca só `root` (FR-014). `remove` leva os `edits` com a empresa. |

## Funções puras (`edits.ts`)

- `applyEdits(base: OrgNode, edits?: CompanyEdits): { root: OrgNode; warnings: string[] }` segue o algoritmo do
  research R3. Não altera `base`. Sem `edits`, devolve `{ root: base, warnings: [] }`.
- `descendantIds(node: OrgNode): Set<string>` devolve a própria pessoa e toda a sua equipa.
- `validBosses(root, id): OrgNode[]` devolve todas as pessoas menos `descendantIds(id)` e a chefia atual (FR-009).
- `validateDraft(draft): Record<string, string>` devolve os erros por campo (`name`, `email`, `info`), segundo as
  regras do research R6.
- `draftFromNode(n)` e `fieldsFromDraft(draft)` convertem entre o nó e o rascunho do formulário. Os clientes e os
  campos livres passam para texto e de volta: `info` fica uma linha `Nome: valor` cada, e os clientes repetidos
  fundem-se.
- `readEdits(v: unknown): CompanyEdits | undefined` lê o que está guardado **sem lançar erros**. Descarta as
  entradas com uma forma inválida e verifica os campos com as mesmas regras do `validateOrg`.
- `exportJson(root): string`: `JSON.stringify(root, null, 2)`.

## Estado no OrgStore (diferença)

| Membro                        | Notas                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| `applied`                     | `computed(() => applyEdits(company.root, company.edits))` da empresa vista                              |
| `root`                        | passa a `applied().root`, por isso a árvore, o diagrama, o breadcrumb, o detalhe e a pesquisa não mudam |
| `editWarnings`                | `applied().warnings`                                                                                    |
| `editMode`                    | `signal(false)`, não é guardado                                                                         |
| `editing`                     | `signal<{ kind: 'add' \| 'edit' \| 'move' \| 'remove' \| 'category'; id: string } \| null>`             |
| `addPerson(parentId, fields)` | `people[randomUUID()] = { parent, fields }` e seleciona a pessoa nova                                   |
| `savePerson(id, fields)`      | junta os `fields` aos de `people[id]`                                                                   |
| `movePerson(id, parentId)`    | `people[id].parent = parentId`                                                                          |
| `removePerson(id, mode)`      | `people[id].removed = mode` e seleciona a chefia                                                        |
| `setCategory(v)`              | `edits.category = v`                                                                                    |
| `discardEdits()`              | `edits = undefined` na empresa vista                                                                    |
| `companyEdits(fn)`            | auxiliar privado: aplica `fn` aos `edits` da empresa vista, por `companies.update`                      |

## Persistência

A chave é a mesma, `orgchart.companies.v1`. Cada empresa pode ter mais `edits`; as empresas que não os têm continuam
válidas. Ver [contracts/storage-edits.md](contracts/storage-edits.md).
