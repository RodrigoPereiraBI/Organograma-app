# Data Model — 003-drawio-import

## DrawioDoc (input)

| Campo                         | Tipo                        | Regra                                                                                              |
| ----------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------- |
| `pages`                       | lista                       | obrigatório (é o que identifica o formato). Usa-se só `pages[0]`                                   |
| `pages[0].cells`              | lista                       | obrigatório                                                                                        |
| `cell.type`                   | `"node" \| "edge" \| outro` | outros tipos são ignorados                                                                         |
| `cell.id`                     | string                      | obrigatório em caixas                                                                              |
| `cell.label`                  | string                      | obrigatório em caixas, com uma linha não vazia (o nome)                                            |
| `cell.source` / `cell.target` | string                      | numa seta, ambos têm de ser ids de caixas e diferentes entre si; senão a seta é ignorada com aviso |

## Saída: `{ root: OrgNode, warnings: string[] }`

- `OrgNode` é o mesmo da feature 001 ([data-model 001](../001-org-tree-search/data-model.md)).
- Raiz virtual (só com várias raízes): `{ id: "__org__", name: "Organização", role: "", children: [...] }`.

## Estado (OrgStore), diferença face à 001

| Signal     | Tipo       | Notas                                                                                                               |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------------------------- |
| `warnings` | `string[]` | Num carregamento com sucesso, recebe os avisos desse carregamento (lista vazia se não houver). Numa falha, não muda |
