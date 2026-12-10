# Contrato: ficheiro JSON da organização (acrescento da 007)

Estende [001 contracts/org-json.md](../../001-org-tree-search/contracts/org-json.md). Tudo o que lá está
continua válido.

## Campos novos

```ts
interface OrgNode {
  // … campos da 001/002
  phone?: string;     // telefone da pessoa, texto livre
  email?: string;     // email da pessoa; formato algo@domínio.ext
  category?: string;  // só na raiz: categoria da empresa (texto livre). Nos outros nós é ignorado.
}
```

Exemplo:

```json
{
  "id": "ceo",
  "name": "Ana Silva",
  "role": "CEO",
  "category": "Tecnologia",
  "email": "ana.silva@exemplo.pt",
  "phone": "+351 912 345 678",
  "children": []
}
```

## Erros novos (recusam o ficheiro)

| Caso                         | Mensagem                                    |
| ---------------------------- | ------------------------------------------- |
| `phone` existe e não é texto | `Nó "<id>": "phone" tem de ser texto.`      |
| `email` existe e não é texto | `Nó "<id>": "email" tem de ser texto.`      |
| `category` existe e não é texto | `Nó "<id>": "category" tem de ser texto.` |

## Avisos novos (não recusam o ficheiro)

| Caso                          | Aviso                                                               |
| ----------------------------- | ------------------------------------------------------------------- |
| `email` com formato inválido  | `Email inválido em "<name>" (<id>): "<email>". Não é mostrado.`     |

## Compatibilidade

- Os ficheiros sem estes campos carregam como antes, sem avisos.
- O draw.io (003) não produz estes campos: "Email:" e "Tel:" continuam a ir para `info`.
