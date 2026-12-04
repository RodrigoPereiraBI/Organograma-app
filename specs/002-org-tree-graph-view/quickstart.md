# Quickstart — validar a 002-org-tree-graph-view

```powershell
Set-Location 'C:\repos\Organograma-app'
npm test -- --watch=false
npm start
```

A entrada é a de [contracts/org-json.md da 001](../001-org-tree-search/contracts/org-json.md), com o campo
`info` de [contracts/org-json-info.md](contracts/org-json-info.md).

## Testes automáticos

- `toElements(sample)` dá 9 nós e 8 arestas. A aresta `ceo->cco` existe. O label de `am1` é
  `"Sofia Matos\nAccount Manager"`, sem clientes.
- `idsOf(filterTree([sample], 'umbrella'))` dá `{ceo, cco, am2, am3}`.
- `countBelow(ceo)` dá 8, `countBelow(am2)` dá 1 e `countBelow(dev1)` dá 0.
- `parseOrg` aceita `info: {"Email": "x"}` e `info: {}`, e rejeita `info: []`, `info: null` e
  `info: {"Idade": 3}` com a mensagem do contrato.
- Os testes da 001 continuam a passar.

## Cenários manuais

| #   | Passos                                                                           | Esperado                                                                                                                                                                                             |
| --- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | Carregar o exemplo                                                               | A árvore à esquerda e o diagrama com 9 caixas (só nome e cargo) e a raiz no topo. **O painel de detalhe está fechado**                                                                               |
| G2  | Roda do rato no diagrama; arrastar o fundo; arrastar uma caixa                   | Zoom; pan; a caixa não se move                                                                                                                                                                       |
| G3  | Zoom num canto e depois "Enquadrar"                                              | As 9 caixas ficam visíveis                                                                                                                                                                           |
| G4  | Selecionar Carla Sousa na árvore                                                 | O painel abre à direita e o diagrama encolhe sem ficar tapado. Carla Sousa fica centrada e destacada, com o caminho até Ana Silva destacado                                                          |
| G5  | Clicar em Rui Costa no diagrama                                                  | Árvore: Rui Costa selecionado e visível. Breadcrumb "Ana Silva (CEO) › Rui Costa (CTO)". O painel mostra Rui Costa, o chefe Ana Silva, o subordinado direto Marta Reis (clicável) e 3 pessoas abaixo |
| G6  | No painel, clicar em "Marta Reis"                                                | A seleção passa para Marta Reis em todas as vistas                                                                                                                                                   |
| G7  | Clicar ✕ no painel                                                               | O painel fecha e Marta Reis continua destacada na árvore e no diagrama. O diagrama volta a ocupar a largura                                                                                          |
| G8  | Colar um JSON com `"info": {"Email": "ana@x.pt"}` na raiz e selecionar Ana Silva | Secção "Informação" com Email → ana@x.pt                                                                                                                                                             |
| G9  | Pesquisar "umbrella"                                                             | Fora da cadeia até Carla Sousa, as caixas ficam esbatidas, mas não desaparecem nem se movem                                                                                                          |
| G10 | Passar o rato sobre o nome de Tiago Pires na árvore                              | Painel flutuante com Nome, Cargo e Clientes (Initech). Desaparece ao sair                                                                                                                            |
| G11 | Comparar a árvore com a do p360-app                                              | Linhas de 30 px, setas, indentação de 40 px, seleção com a barra `#0096ad`                                                                                                                           |
| G12 | Redimensionar a janela ou a coluna da árvore                                     | O diagrama ocupa o espaço que sobra. "Enquadrar" continua correto                                                                                                                                    |
| G13 | Organização larga (1 chefe com 30 subordinados, gerada na consola)               | Legível depois de "Enquadrar" e com zoom. Se não for, reabrir o R1 (dagre)                                                                                                                           |
| G14 | Carregar outra estrutura com o painel aberto                                     | O painel fecha e a seleção é limpa                                                                                                                                                                   |
