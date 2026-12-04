# Contrato (delta): campo `info` no JSON da organização

Estende o [contrato da 001](../../001-org-tree-search/contracts/org-json.md). O resto não muda.

```ts
interface OrgNode {
  // ...campos da 001
  info?: Record<string, string>; // pares chave → valor mostrados no painel de detalhe
}
```

Exemplo:

```json
{
  "id": "am1",
  "name": "Sofia Matos",
  "role": "Account Manager",
  "clients": ["ACME"],
  "info": { "Email": "sofia@empresa.pt", "Localização": "Lisboa" }
}
```

## Erro novo

| Caso                                                                                  | Mensagem                                            |
| ------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `info` não é objeto (lista, `null`, texto, número) ou tem algum valor que não é texto | `Nó "<id>": "info" tem de ter só valores de texto.` |

- `info` vazio (`{}`) é aceite, e o painel não mostra a secção "Informação".
- O `info` não entra na pesquisa.
