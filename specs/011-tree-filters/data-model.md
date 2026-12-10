# Data Model: Filtros na árvore e entre organizações

Nada novo é guardado. O formato dos ficheiros, das organizações guardadas e do `localStorage` não muda.

## Filters (`companies.ts`, só de sessão)

| Campo        | Tipo       | Regra                                                                                                                                                        |
| ------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `role`       | `string`   | Aparado. Vazio = não restringe. Corresponde se o cargo da pessoa o contém, sem distinguir maiúsculas; os acentos contam. Pessoa sem cargo nunca corresponde. |
| `companies`  | `string[]` | Nomes de empresas carregadas. Vazio = não restringe. OU entre os valores.                                                                                    |
| `categories` | `string[]` | `categoryKey` das categorias existentes; `''` = "Sem categoria". Vazio = não restringe. OU.                                                                  |

- Os três combinam-se com E (FR-002), e com a pesquisa, se houver (FR-010).
- `filtersActive(f)`: algum dos três preenchido.
- `pruneFilters(f, companies)`: tira de `companies` os nomes inexistentes e de `categories` as chaves que nenhuma
  empresa tem. O store só usa o resultado (`activeFilters`).
- `companyPasses(c, f)`: o nome está em `f.companies` (se não vazio) E a chave da categoria (ou `''`) está em
  `f.categories` (se não vazio).

## PersonRow (`companies.ts`)

`{ company: string; category: string | null; id: string; name: string; role: string }`

- Uma por pessoa que corresponde, em todas as empresas que passam `companyPasses`, com as edições aplicadas.
- Nunca inclui a raiz virtual `__org__`.
- Ordem: empresas pela ordem da lista, pessoas pela ordem da hierarquia (pré-ordem).
- A chave de uma linha é `company + '/' + id` (os ids repetem-se entre empresas).

## OrgStore (signals novos)

| Signal          | Tipo                    | Notas                                                                         |
| --------------- | ----------------------- | ----------------------------------------------------------------------------- |
| `filters`       | `Filters`               | O que o utilizador escolheu. Limpo por `load` e "Limpar filtros".             |
| `activeFilters` | `computed<Filters>`     | `pruneFilters(filters, companies)`                                            |
| `filtersActive` | `computed<boolean>`     |                                                                               |
| `people`        | `computed<PersonRow[]>` | `filterPeople(companies, activeFilters, query)`: o conjunto filtrado (FR-008) |
| `view`          | `'graph' \| 'list'`     | Começa em `'graph'`. Não guardado.                                            |

Sai: `categoryFilter`, `setCategoryFilter`. `visibleGroups` passa a usar `activeFilters.categories` e a manter
sempre a empresa aberta (research R3).
