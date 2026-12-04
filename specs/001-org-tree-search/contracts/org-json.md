# Contrato: ficheiro JSON da organização

Esta é a única interface externa da aplicação: o JSON que o utilizador carrega por ficheiro, colado ou pelo exemplo.

## Formato

```ts
interface OrgNode {
  id: string;          // único em toda a árvore
  name: string;
  role: string;
  clients?: string[];
  children?: OrgNode[];
}
```

O documento é **um** `OrgNode` (a raiz). O exemplo canónico está em `public/examples/sample-org.json` e é igual ao
do `docs/handoff.md` §3.

## Erros (mensagens mostradas ao utilizador)

| Caso | Mensagem (forma) |
|---|---|
| JSON inválido ou vazio | `JSON inválido: <mensagem do parser>` |
| Topo não é objeto (array, null, primitivo) | `É esperada uma única raiz (objeto).` |
| `id` em falta, vazio ou não-string | `Nó em <caminho>: "id" tem de ser texto não vazio.` |
| `id` repetido | `id duplicado: "<id>".` |
| `name`/`role` não-string | `Nó "<id>": "<campo>" tem de ser texto.` |
| `clients` não é array de strings | `Nó "<id>": "clients" tem de ser uma lista de textos.` |
| `children` não é array | `Nó "<id>": "children" tem de ser uma lista.` |
| `info` não é objeto de textos (ver [002](../../002-org-tree-graph-view/contracts/org-json-info.md)) | `Nó "<id>": "info" tem de ter só valores de texto.` |

`<caminho>` é o caminho de índices desde a raiz (ex.: `raiz › 1 › 0`), para o caso de o nó não ter um `id` utilizável.

Garantia: um carregamento falhado **nunca** altera a árvore que já estava carregada.
