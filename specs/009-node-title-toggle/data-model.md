# Data Model: Título do nó

## Preferência (OrgStore)

| Membro    | Tipo                       | Regras                                                                                                      |
| --------- | -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `titleBy` | `signal<'name' \| 'role'>` | Começa com `localStorage['orgchart.title']`: `'role'` → `'role'`; qualquer outro valor, ou nenhum → `'name'`. Cada mudança é guardada. |

Não é um dado da organização: não entra em `companies`, no ficheiro, nem no ficheiro descarregado.

## Funções puras

- `titleOf(n: OrgNode, mode: 'name' | 'role'): { title: string; sub: string }`: com `mode === 'role'` e `n.role.trim()`
  não vazio, devolve `{ title: n.role, sub: n.name }`. Senão, devolve `{ title: n.name, sub: n.role }`.
- `nodeCard(title, sub, avatarName)`: o título numa linha em destaque, `sub` em até 2 linhas discretas, e as iniciais
  de `avatarName` (o nome da pessoa).
- `toElements(root, mode = 'name')`: a imagem de cada nó é
  `nodeCard(titleOf(n, mode).title, titleOf(n, mode).sub, n.name)`.
