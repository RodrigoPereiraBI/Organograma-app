# Contrato — catálogo de empresas

## Ficheiro `public/companies/catalog.json`

Servido em `companies/catalog.json` (relativo ao `<base href>`).

```json
[
  { "name": "Exemplo", "file": "exemplo.json" },
  { "name": "Acme", "file": "acme.json" }
]
```

- Tem de ser uma lista. Outra coisa → catálogo vazio e o aviso "O catálogo de empresas está inválido."
- Cada entrada: `name` (texto não vazio) e `file` (ver data-model.md). Entradas inválidas são ignoradas, com o
  aviso "Entradas do catálogo ignoradas: …" (pela posição, `#3`, se não tiver nome).
- Falha de rede ou JSON ilegível → catálogo vazio e o aviso "Não foi possível obter o catálogo de empresas.". As
  empresas do utilizador e o carregamento de ficheiros continuam a funcionar.

## Ficheiros das empresas `public/companies/<file>`

- Mesmos formatos que um upload: JSON aninhado (feature 001) ou export do draw.io (feature 003).
- Validados com `parseInput`, como qualquer input. Inválido ou indisponível → erro
  `Não foi possível abrir "<name>": <motivo>` e a empresa vista não muda. Não afeta as outras entradas.
- O nome da empresa é o `name` do catálogo, não o nome do ficheiro.

## Para acrescentar uma empresa

1. Copiar o ficheiro para `public/companies/`.
2. Juntar `{ "name": "...", "file": "<ficheiro>.json" }` ao `catalog.json`.
3. Publicar a aplicação. Nada mais muda.

## Menu (UI)

- Campo "Empresa" (combobox) no topo, com o nome da empresa vista.
- Focar ou tocar abre a lista com todas as entradas do menu; escrever filtra (sem maiúsculas nem acentos).
- Sem resultados: opção desativada "Nenhuma empresa corresponde".
- Enter ou toque numa opção abre a empresa e fecha a lista; Escape fecha e repõe o nome da empresa vista.
- Empresas do utilizador: ícone com o texto acessível "carregada por si". O botão de remover só aparece quando a
  empresa vista é do utilizador.
