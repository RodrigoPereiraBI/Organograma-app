# Quickstart — validar a 004-multi-company

```powershell
Set-Location 'C:\repos\Organograma-app'
npm test -- --watch=false
npm start
```

## Testes automáticos

- `upsert` acrescenta no fim, e um nome repetido substitui no mesmo sítio.
- `companyName("acme.json", root)` dá "acme"; sem ficheiro, dá `root.name`.
- `readStored` aceita uma lista válida, descarta entradas inválidas com aviso e trata texto ilegível sem lançar
  erro (contracts/storage.md).
- `otherMatches` não devolve resultados da empresa vista e respeita o limite.
- Store: `load` em duas empresas mantém as duas; `remove` da vista passa à seguinte; um `load` falhado não muda
  nada; o `localStorage` reflete a lista.
- Os testes da 001–003 continuam a passar.

## Cenários manuais

| #   | Passos                                                                | Esperado                                                                                                                       |
| --- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| M1  | Carregar `sample-org.json` por ficheiro e depois o export do draw.io  | O seletor mostra "sample-org" e o nome do export; a vista é a do export                                                        |
| M2  | Mudar no seletor para "sample-org"                                    | Árvore, diagrama e breadcrumb só com pessoas da sample; seleção limpa                                                          |
| M3  | Carregar de novo `sample-org.json` alterado                           | Continua a haver 2 empresas; "sample-org" tem a versão nova                                                                    |
| M4  | Com a sample vista, pesquisar um nome que só existe no export         | A árvore não tem resultados; "Noutras empresas" mostra a pessoa com o nome da empresa; um clique muda de empresa e seleciona-a |
| M5  | Recarregar a página (F5)                                              | As 2 empresas reaparecem, sem carregar nada                                                                                    |
| M6  | Remover a empresa vista                                               | Passa a ver-se a outra; ao remover a última, aparece o estado vazio; F5 confirma                                               |
| M7  | Na consola, `localStorage.setItem('orgchart.companies.v1', '{')` e F5 | A app arranca vazia, com o aviso de dados ilegíveis                                                                            |
| M8  | Carregar um ficheiro inválido com 2 empresas carregadas               | Erro; as 2 empresas ficam iguais                                                                                               |
