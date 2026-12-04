# Contrato: empresas guardadas no browser

- **Onde**: `localStorage`, chave `orgchart.companies.v1`.
- **Valor**: JSON de uma lista de empresas, pela ordem da lista na aplicação:

```json
[
  { "name": "acme", "root": { "id": "ceo", "name": "Ana Silva", "role": "CEO", "children": [] } },
  { "name": "globex", "root": { "id": "ceo", "name": "Rui Costa", "role": "CEO" } }
]
```

- `root` segue o formato aninhado de [contracts/org-json.md da 001](../../001-org-tree-search/contracts/org-json.md)
  (com o `info` da 002). Um export do draw.io é guardado já convertido.

## Leitura no arranque

| Caso                                                          | Resultado                                                                                                 |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| chave ausente                                                 | sem empresas, sem aviso                                                                                   |
| valor que não é JSON, ou não é uma lista                      | sem empresas; aviso `Os dados guardados estavam ilegíveis e foram ignorados.`                             |
| entrada sem `name` de texto não vazio, ou com `root` inválida | essa entrada é ignorada; aviso `Empresas guardadas ignoradas por estarem inválidas: <nome ou posição>, …` |
| dois `name` iguais                                            | fica a última                                                                                             |

## Escrita

| Caso               | Resultado                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------- |
| `companies` muda   | escreve a lista inteira                                                                  |
| sem espaço (quota) | a sessão continua; aviso `Não foi possível guardar "<nome>" neste browser (sem espaço).` |
| lista vazia        | remove a chave                                                                           |
