# Data Model — 001-org-tree-search

## OrgNode (input, validado)

| Campo | Tipo | Regra |
|---|---|---|
| `id` | string | obrigatório, não vazio, único em toda a árvore |
| `name` | string | obrigatório |
| `role` | string | obrigatório |
| `clients` | string[] | opcional; todos os elementos são strings |
| `children` | OrgNode[] | opcional; cada elemento é um OrgNode válido |

- Há exatamente uma raiz, e é um objeto (um array no topo é rejeitado).
- Campos desconhecidos são ignorados. Mantêm-se no objeto, mas nenhuma vista os usa.
- O formato exato está em [contracts/org-json.md](contracts/org-json.md).

## OrgIndex (derivado, construído uma vez por carregamento)

| Campo | Tipo | Descrição |
|---|---|---|
| `byId` | `Map<string, OrgNode>` | acesso direto por id |
| `parentOf` | `Map<string, string>` | id → id do chefe direto (a raiz não aparece) |

- `path(index, id): OrgNode[]` sobe pelo `parentOf` até à raiz e devolve a lista da raiz até ao `id`. O resultado é o
  breadcrumb.

## MatchInfo (derivado, por nó e por termo)

| Campo | Tipo | Descrição |
|---|---|---|
| `name` | boolean | o termo aparece no nome |
| `role` | boolean | o termo aparece no cargo |
| `clients` | string[] | clientes onde o termo aparece |

## Estado da aplicação (OrgStore)

| Signal | Tipo | Notas |
|---|---|---|
| `root` | `OrgNode \| null` | só é substituído por um carregamento válido |
| `index` | computed `OrgIndex \| null` | a partir de `root` |
| `selectedId` | `string \| null` | seleção única (partilhada com a 002) |
| `query` | `string` | já sem espaços à volta e já com o debounce aplicado |
| `filtered` | computed `OrgNode[]` | `[]` sem root; `[root]` sem query; senão `filterTree([root], query)` |
| `error` | `string \| null` | mensagem do último carregamento falhado |

### Transições

- `load(text)` com sucesso: `root` passa a ser o novo, `selectedId` fica `null`, `query` fica `''` e `error` fica `null`.
- `load(text)` com falha: `error` recebe a mensagem e o resto não muda.
- `select(id)`: `selectedId` passa a `id`. Só aceita ids que existam em `index.byId`.
- `setQuery(q)`: `query` passa a `q.trim()`.
