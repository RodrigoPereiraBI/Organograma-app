# Contrato: export JSON do draw.io

## Entrada aceite (forma mínima)

```json
{
  "pages": [
    {
      "cells": [
        { "id": "a", "type": "node", "label": "Ana Silva\nCEO" },
        {
          "id": "b",
          "type": "node",
          "label": "Sofia Matos\nAccount Manager\nClientes: ACME, Globex"
        },
        { "id": "e1", "type": "edge", "source": "b", "target": "a" }
      ]
    }
  ]
}
```

Label: a primeira linha é o nome. `Clientes: A, B` dá os clientes. Uma linha `Chave: valor` (ex.: `Email: …`,
`Tel: …`) dá um campo de `info` (FR-011). As restantes linhas formam o cargo.

Seta `source → target` = **source reporta a target**. Os outros campos (`version`, `name`, `parent`, `html`, …) são
ignorados.

## Avisos (o carregamento continua)

| Caso                                                   | Aviso                                                                  |
| ------------------------------------------------------ | ---------------------------------------------------------------------- |
| seta de uma pessoa para ela própria                    | `Seta <id> de "<Nome>" para si próprio ignorada.`                      |
| seta sem uma das pontas, ou com uma ponta desconhecida | `Seta <id> sem ligação completa ignorada<(ligada a "<Nome>")>.`        |
| várias pessoas sem chefe                               | `Várias pessoas sem chefe agrupadas em "Organização": <Nome>, <Nome>.` |
| mais de uma página                                     | `Só a primeira página ("<nome>") foi usada.`                           |

## Erros (o carregamento falha e a árvore anterior fica)

| Caso                                   | Mensagem                                           |
| -------------------------------------- | -------------------------------------------------- |
| sem `pages[0].cells`                   | `Export do draw.io sem páginas ou células.`        |
| caixa sem `label` ou com o label vazio | `Caixa <id> sem nome.`                             |
| pessoa com 2 chefes distintos          | `"<Nome>" tem mais do que um chefe: "<A>", "<B>".` |
| ciclo                                  | `Ciclo na hierarquia: <A> › <B> › <A>.`            |
| nenhuma caixa                          | `Export do draw.io sem pessoas.`                   |

Depois da conversão, aplicam-se também as regras de [contracts/org-json.md da 001](../001-org-tree-search/contracts/org-json.md)
(ex.: ids duplicados).
