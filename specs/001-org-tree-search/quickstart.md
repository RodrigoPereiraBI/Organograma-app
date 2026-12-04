# Quickstart — validar a 001-org-tree-search

## Pré-requisitos

Node 24 e `npm install`. No Windows, corre os comandos a partir de `C:\repos\Organograma-app` (com o C maiúsculo).

```powershell
npm test -- --watch=false   # Vitest: org.spec.ts + smoke test do App
npm start                   # http://localhost:4200
```

## Testes automáticos (têm de passar)

- `parseOrg`: aceita o exemplo; rejeita os casos da tabela em [contracts/org-json.md](contracts/org-json.md).
- `path`: `path(idx, 'am3')` devolve `ceo, cco, am2, am3`.
- `filterTree`:
  - "umbrella" mantém `ceo → cco → am2 → am3` e corta o ramo do `cto`;
  - "marta" mantém `eng1` com `dev1` e `dev2`;
  - "zzz" devolve `[]`.

## Cenários manuais

| # | Passos | Esperado |
|---|---|---|
| Q1 | Clicar "Carregar exemplo" | Aparece a raiz Ana Silva (CEO), aberta, com Rui Costa e Pedro Neves |
| Q2 | Colar `[1,2]` e "Carregar" | Erro "É esperada uma única raiz (objeto)." e a árvore anterior fica intacta |
| Q3 | Pesquisar "umbrella" | Só a cadeia até Carla Sousa, toda aberta, com "cliente: **Umb**rella" destacado |
| Q4 | Pesquisar "marta" | Marta Reis com João Lopes e Inês Faria |
| Q5 | Limpar a pesquisa | Volta a árvore completa: raiz aberta e antecessores da seleção abertos |
| Q6 | Clicar em Tiago Pires | Painel: Account Manager, Initech, chefe Pedro Neves, 1 subordinado direto |
| Q7 | Com Carla Sousa selecionada, clicar "Pedro Neves (CCO)" no breadcrumb | Pedro Neves fica selecionado e o painel é atualizado |
| Q8 | Escrever "dev" depressa | A lista só filtra ~250 ms depois da última tecla |
| Q9 | Carregar um ficheiro com `id` duplicado | Erro `id duplicado: "..."`, e a árvore anterior fica intacta |
