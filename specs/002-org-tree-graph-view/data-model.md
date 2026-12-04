# Data Model — 002-org-tree-graph-view

Não há entidades persistidas novas. Tudo deriva do `OrgStore` da 001 ([data-model 001](../001-org-tree-search/data-model.md)).

## GraphElements (derivado: `toElements(root)`)

| Elemento | `data`                                                                       | Origem                              |
| -------- | ---------------------------------------------------------------------------- | ----------------------------------- |
| nó       | `id` = `OrgNode.id`; `label` = `name` + `\n` + `role` (sem clientes, FR-010) | cada `OrgNode`                      |
| aresta   | `id` = `<pai>-><filho>`; `source` = pai; `target` = filho                    | cada par chefe → subordinado direto |

- O exemplo dá 9 nós e 8 arestas.

## OrgNode: campo novo (estende o [data-model 001](../001-org-tree-search/data-model.md))

| Campo  | Tipo                     | Regra                                                                                                       |
| ------ | ------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `info` | `Record<string, string>` | opcional; tem de ser um objeto (não lista, não `null`) com todos os valores em texto. Não entra na pesquisa |

## Derivados para o painel

| Valor                | Origem                                    |
| -------------------- | ----------------------------------------- |
| chefe direto         | `selectedPath` (penúltimo)                |
| subordinados diretos | `children` do selecionado (clicáveis)     |
| total abaixo         | `countBelow(node)`: todos os descendentes |
| informação           | `Object.entries(node.info ?? {})`         |

## Classes visuais no diagrama (derivadas, não guardadas)

| Classe     | Quando                                                               | Origem                |
| ---------- | -------------------------------------------------------------------- | --------------------- |
| `selected` | nó com `id === OrgStore.selectedId`                                  | seleção               |
| `path`     | antecessores do selecionado e as arestas entre eles                  | `node.predecessors()` |
| `faded`    | nós e arestas fora de `idsOf(OrgStore.filtered)`, com pesquisa ativa | pesquisa              |

## Estado efémero do componente

| Estado           | Onde       | Notas                                                                                                          |
| ---------------- | ---------- | -------------------------------------------------------------------------------------------------------------- |
| `cy` (instância) | `OrgGraph` | criado no primeiro `root`; destruído no `ngOnDestroy`                                                          |
| zoom/pan         | Cytoscape  | não é guardado (FR-012)                                                                                        |
| `hovered`        | `OrgTree`  | `{ node, x, y } \| null` para o painel flutuante                                                               |
| `detailOpen`     | `OrgStore` | `false` no início e depois de `load()`; `true` em `select()`; `false` em `closeDetail()` (a seleção mantém-se) |
