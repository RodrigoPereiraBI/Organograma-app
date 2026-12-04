# Contrato (delta): `contacts` no formato aninhado

Acrescenta-se a [contracts/org-json.md da 001](../../001-org-tree-search/contracts/org-json.md) (e ao `info` da 002).
É também o formato do ficheiro exportado (FR-013).

```json
{
  "id": "ana",
  "name": "Ana Silva",
  "role": "CEO",
  "clients": ["ACME"],
  "info": { "Localização": "Lisboa" },
  "contacts": [
    { "type": "email", "value": "ana@empresa.pt" },
    { "type": "phone", "value": "+351 912 345 678" },
    { "type": "other", "label": "Teams", "value": "ana.silva" }
  ]
}
```

## Erros de validação (o carregamento falha e as empresas ficam iguais)

| Caso | Mensagem |
|---|---|
| `contacts` não é uma lista | `Nó "<id>": "contacts" tem de ser uma lista.` |
| contacto sem `type` válido | `Nó "<id>": contacto <n> com tipo inválido (email, phone ou other).` |
| `value` vazio ou não-texto | `Nó "<id>": contacto <n> sem valor.` |
| `other` sem `label` | `Nó "<id>": contacto <n> do tipo other precisa de "label".` |

Ao carregar um ficheiro não se valida o formato do email nem do telefone: ficam como vierem. As regras de formato
(research R3) aplicam-se só no formulário.
