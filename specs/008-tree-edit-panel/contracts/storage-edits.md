# Contrato: edições guardadas no browser (acrescento da 008)

Estende [004 contracts/storage.md](../../004-multi-company/contracts/storage.md). A chave e a lista de empresas
continuam iguais. Cada empresa pode ter, a mais, `edits`:

```json
{
  "name": "acme",
  "root": { "id": "ceo", "name": "Ana Silva", "role": "CEO", "children": [] },
  "edits": {
    "category": "Tecnologia",
    "people": {
      "ceo": { "fields": { "email": "ana@acme.pt" } },
      "7f9c…": {
        "added": true,
        "parent": "ceo",
        "fields": { "name": "Carla Mendes", "role": "Analista" }
      },
      "dev1": { "removed": "reassign" },
      "dev2": { "parent": "cto" }
    }
  }
}
```

## Leitura (ao arrancar)

- Um `edits` em falta ou que não seja um objeto conta como "sem edições". Não dá aviso.
- Uma entrada de `people` com forma inválida é descartada e as outras ficam. Formas inválidas:
  - não é um objeto;
  - `parent` não é texto;
  - `removed` não é `reassign` nem `cascade`;
  - `added` não é `true`, ou vem sem `parent`;
  - `fields` com tipos errados;
  - `name` vazio;
  - `email` não vazio e inválido.

  Se alguma entrada for descartada, aparece um aviso: `Edições guardadas inválidas ignoradas em "<empresa>".`

- `root` é validado como antes (`validateOrg`). Uma empresa inválida é ignorada, com as suas edições.

## Escrita

A mesma da 004: a lista inteira é escrita sempre que muda, e o erro de falta de espaço já tem aviso.

# Contrato: ficheiro descarregado (FR-015)

- O formato é o JSON aninhado da [001](../../001-org-tree-search/contracts/org-json.md) +
  [007](../../007-new-data-fields/contracts/org-json.md), com as edições já aplicadas, e sem `edits`.
- O nome do ficheiro é `<nome da empresa>.json`, por isso volta a carregar com o mesmo nome de empresa.
- A raiz virtual `__org__` do draw.io sai como uma pessoa normal.
- Garantia: carregar este ficheiro numa empresa que ainda tem as mesmas edições dá a mesma árvore (research R2,
  idempotência).
