# Data Model: Novos campos de dados

## OrgNode (pessoa), em `src/app/org.ts`

| Campo      | Tipo     | Novo | Regras                                                                                   |
| ---------- | -------- | ---- | ---------------------------------------------------------------------------------------- |
| `phone`    | string?  | ✅   | Se existir, tem de ser texto (senão: erro). Vazio ou só espaços = não existe.            |
| `email`    | string?  | ✅   | Se existir, tem de ser texto (senão: erro). Formato inválido → aviso e não é mostrado.   |
| `category` | string?  | ✅   | Se existir, tem de ser texto (senão: erro). **Só a raiz conta**: é a categoria da empresa. |

Os campos que já existiam (`id`, `name`, `role`, `clients`, `children`, `info`) não mudam.

## Company, em `src/app/companies.ts`

Não muda (`name`, `root`). A categoria é derivada, não guardada:

- `categoryOf(c: Company): string | null`: `c.root.category?.trim()`, e vazio dá `null`.

## Derivados (puros)

- `isEmail(v: string): boolean`: a regex de R3, aplicada ao valor com trim.
- `emailWarnings(root: OrgNode): string[]`: uma mensagem por pessoa com email preenchido e inválido:
  `Email inválido em "<name>" (<id>): "<email>". Não é mostrado.`
- `groupByCategory(companies: Company[]): { label: string | null; companies: Company[] }[]`
  - A chave é `trim().toLowerCase()` e o rótulo é a primeira forma encontrada.
  - Os grupos vão por ordem alfabética (`localeCompare(…, 'pt', { sensitivity: 'base' })`), com o grupo
    `null` ("Sem categoria") no fim.
  - Dentro de cada grupo, as empresas mantêm a ordem da lista.
- `filterGroups(groups, key: string | null)`: com `key` nulo, ou se nenhum grupo tiver essa chave, devolve
  todos os grupos. Senão devolve só o grupo dessa chave.

## Estado no OrgStore

- `categoryFilter = signal<string | null>(null)`: a chave normalizada, ou `null` para "Todas". Não é
  guardada.
- `groups = computed(() => groupByCategory(companies()))`
- `hasCategories = computed(() => groups().some(g => g.label !== null))`
- `visibleGroups = computed(() => filterGroups(groups(), categoryFilter()))`
- `setCategoryFilter(key)`: grava o filtro e, se a empresa vista não estiver nos grupos visíveis, faz
  `switchTo` da primeira que estiver.

## Persistência

O formato do `localStorage` não muda ([004 contracts/storage.md](../004-multi-company/contracts/storage.md)).
Os novos campos vão dentro do `root`, que já é guardado inteiro e validado de novo com `validateOrg` ao
arrancar.
