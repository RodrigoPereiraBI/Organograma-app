# Data Model — 004-multi-company

## Company

| Campo  | Tipo      | Regra                                                                                                                              |
| ------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `name` | string    | não vazio, aparado. Único na lista; um nome repetido substitui a empresa (FR-003). Vem do ficheiro ou de `root.name` (research R3) |
| `root` | `OrgNode` | a árvore validada da 001/003. Os ids só têm de ser únicos dentro desta empresa (FR-008)                                            |

## Estado (OrgStore), diferença face à 003

| Signal      | Tipo             | Notas                                                                                              |
| ----------- | ---------------- | -------------------------------------------------------------------------------------------------- |
| `companies` | `Company[]`      | pela ordem de carregamento; substituir mantém a posição. Guardado no `localStorage` a cada mudança |
| `current`   | `string \| null` | nome da empresa vista. `null` só sem empresas                                                      |
| `root`      | `computed`       | era um signal; agora é a `root` da empresa `current`, ou `null`                                    |
| `warnings`  | `string[]`       | também recebe os avisos da leitura do armazenamento (FR-011) e de quota cheia (FR-012)             |

`selectedId`, `query`, `error` e `detailOpen` não mudam de tipo.

## Transições

| Ação                                | Efeito                                                                                                                      |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `load(text, fileName?)` com sucesso | upsert da empresa; `current` = esse nome; limpa seleção, pesquisa e erro; fecha o detalhe; `warnings` = avisos da conversão |
| `load` falhado                      | só `error` muda (FR-010)                                                                                                    |
| `switchTo(name)`                    | `current` = name; limpa a seleção; fecha o detalhe; mantém a pesquisa                                                       |
| `remove(name)`                      | tira a empresa; se era a vista, `current` passa à seguinte, à anterior ou a `null`; limpa a seleção                         |
| arranque                            | lê e valida o armazenamento; `current` = primeira empresa                                                                   |
