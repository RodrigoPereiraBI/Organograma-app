# Contrato (delta): `edits` no armazenamento da 004

Acrescenta-se a [contracts/storage.md da 004](../../004-multi-company/contracts/storage.md). A chave continua a ser
`orgchart.companies.v1`; o campo `edits` é opcional, e os dados guardados antes desta feature continuam válidos.

```json
[
  {
    "name": "acme",
    "root": { "id": "ceo", "name": "Ana Silva", "role": "CEO" },
    "edits": {
      "ceo": {
        "clients": { "add": ["ACME"], "remove": ["globex"] },
        "contacts": { "add": [{ "type": "email", "value": "ana@empresa.pt" }], "remove": [] },
        "info": { "set": { "Localização": "Lisboa" }, "remove": ["Notas"] }
      }
    }
  }
]
```

## Leitura no arranque

| Caso | Resultado |
|---|---|
| `edits` ausente | `{}` |
| `edits` com forma inválida (ex.: não é objeto, listas com não-textos, contacto inválido) | a empresa carrega sem as alterações inválidas; aviso `Alterações guardadas ignoradas em "<empresa>": <id>, ….` |
