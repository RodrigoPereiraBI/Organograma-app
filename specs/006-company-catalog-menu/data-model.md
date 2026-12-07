# Data Model — 006-company-catalog-menu

## CatalogEntry (novo, de `public/companies/catalog.json`)

| Campo  | Tipo   | Regras                                                                                      |
| ------ | ------ | ------------------------------------------------------------------------------------------- |
| `name` | string | não vazio depois de aparado; único no catálogo (repetido: fica o primeiro)                  |
| `file` | string | caminho relativo a `companies/`, termina em `.json`, sem `..`, sem `/` inicial, sem esquema |

Entradas inválidas são ignoradas, com um aviso (contracts/catalog.md).

## Company (feature 004, sem mudanças)

`{ name: string; root: OrgNode }`. Continua a ser o que se guarda no `localStorage` para as empresas do
utilizador.

## MenuEntry (novo, derivado, não guardado)

| Campo    | Tipo                    | Origem                                                            |
| -------- | ----------------------- | ----------------------------------------------------------------- |
| `name`   | string                  | nome da empresa                                                   |
| `origin` | `'catalog'` \| `'user'` | `'user'` se existir em `companies` (mesmo que também no catálogo) |

`menuEntries(catalog, companies)`: união pelos nomes, sem repetidos, por ordem alfabética (pt). Uma entrada do
utilizador com o nome de uma do catálogo aparece uma só vez, como `'user'` (FR-010).

## Estado no `OrgStore`

| Signal      | Tipo                     | Guardado                      | Notas                                          |
| ----------- | ------------------------ | ----------------------------- | ---------------------------------------------- |
| `companies` | `Company[]`              | sim (`orgchart.companies.v1`) | só as do utilizador (feature 004)              |
| `catalog`   | `CatalogEntry[]`         | não                           | lido ao arrancar                               |
| `fetched`   | `Company[]`              | não                           | empresas do catálogo já obtidas nesta sessão   |
| `all`       | `Company[]` (computed)   | —                             | `fetched` sobreposto por `companies` pelo nome |
| `current`   | `string \| null`         | sim (`orgchart.current`)      | nome da empresa vista                          |
| `menu`      | `MenuEntry[]` (computed) | —                             | `menuEntries(catalog, companies)`              |
| `root`      | computed                 | —                             | agora de `all` (era de `companies`)            |

## Transições

- **Arranque**: ler `companies` e `current` guardados → obter `catalog.json` → abrir `current` se existir no
  menu, senão a primeira entrada do menu, senão estado vazio.
- **open(name)**: em `all` → `switchTo(name)`. Só no catálogo → obter, validar, juntar a `fetched`, `switchTo`.
  Falha → `error` com a mensagem; `current` não muda.
- **load(texto, ficheiro)** (feature 004): sem mudanças; a empresa vai para `companies`.
- **remove(name)**: só se `name` estiver em `companies`. Se também estiver no catálogo e for a vista, mantém
  `current` e mostra a do catálogo (`open`). Senão, regra da feature 004 (passa à seguinte, ou à anterior).
