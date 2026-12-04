# Data Model — 005-person-info-edit

## Contact

| Campo | Tipo | Regra |
|---|---|---|
| `type` | `"email" \| "phone" \| "other"` | obrigatório |
| `label` | string | obrigatório e não vazio quando `type` é `"other"` (ex.: "Teams"); ignorado nos outros tipos |
| `value` | string | aparado e não vazio. Email e telefone seguem as regras de research R3 |

## OrgNode (diferença face à 001–004)

| Campo | Tipo | Regra |
|---|---|---|
| `contacts` | `Contact[]` opcional | validado por `validateOrg` (contracts/org-json-contacts.md) |

## PersonEdit (alterações a uma pessoa)

| Campo | Tipo | Regra |
|---|---|---|
| `clients` | `{ add: string[]; remove: string[] }` opcional | as chaves seguem research R2. `add` e `remove` nunca têm a mesma chave |
| `contacts` | `{ add: Contact[]; remove: string[] }` opcional | `remove` tem as chaves dos contactos da base a esconder |
| `info` | `{ set: Record<string,string>; remove: string[] }` opcional | `remove` tem os nomes de campos da base a esconder |

Um `PersonEdit` sem nada é retirado (não se guardam entradas vazias).

## Company (diferença face à 004)

| Campo | Tipo | Regra |
|---|---|---|
| `edits` | `Record<string, PersonEdit>` opcional | chave = `OrgNode.id` dentro da empresa. Uma entrada para um id que já não existe na base fica guardada, mas não aparece (spec, Edge Cases) |

## OrgStore (diferença face à 004)

| Membro | Notas |
|---|---|
| `root` | passa a `applyEdits(company.root, company.edits)` |
| `saveEdit(id, draft)` | calcula `diffPerson(base, draft)` e grava em `edits[id]` da empresa vista |
| `exportCurrent()` | `{ fileName: "<nome>.json", text }` a partir de `root()` |
| `load` (upsert) | uma empresa com o mesmo nome mantém os seus `edits` e troca só a base (FR-010) |
