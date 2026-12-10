# Data Model: Pesquisa global entre organizações

Os dados das organizações não mudam. Há uma preferência nova e um tipo de resultado novo.

## SearchScope (preferência)

| Campo         | Tipo                 | Regras                                                                                                     |
| ------------- | -------------------- | ---------------------------------------------------------------------------------------------------------- |
| `searchScope` | `'all' \| 'current'` | por omissão `'all'`; guardado em `localStorage['orgchart.scope']`; outro valor guardado conta como `'all'` |

- Com `'current'`, `companyMatches` e `otherMatches` não são mostrados (FR-003). A árvore da empresa aberta é
  filtrada nos dois casos.

## CompanyMatch (resultado de organização)

| Campo  | Tipo     | Regras                                                                        |
| ------ | -------- | ----------------------------------------------------------------------------- |
| `name` | `string` | nome da empresa; corresponde se contém o texto, ignorando maiúsculas (FR-008) |

- `companyMatches(companies, q)` devolve as empresas que correspondem, pela ordem da lista; inclui a empresa aberta.
  Texto vazio → nenhuma.
- Escolher uma → `openResult(name)`: abre-a, sem seleção, e limpa a pesquisa (research R2).

## OtherMatch (resultado de pessoa, já existe)

`{ company, id, name, role }` (feature 004). Escolher um → `openResult(company, id)` (research R3). A lista mostra no
máximo 50 e indica quando há mais (FR-010, research R4).
