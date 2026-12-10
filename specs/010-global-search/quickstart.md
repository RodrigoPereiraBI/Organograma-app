# Quickstart: Pesquisa global entre organizações

## Pré-requisitos

- `npm install`; `npx ng serve`
- Testes: `npx ng test --watch=false`, a partir de `C:\repos\Organograma-app` com C maiúsculo (com `c:` minúsculo o Vitest não encontra testes)
- Três empresas carregadas, por exemplo:
  - `Vodafone.json`, categoria "Telecom", com a pessoa "Sérgio Pinheiro" e um "CFO";
  - `Banco.json`, categoria "Banca", com um "CFO";
  - o exemplo.

## Cenários

1. **Pessoa noutra empresa (US1)**: com o Banco aberto, pesquisar "sérgio" e escolher o resultado. A Vodafone abre,
   Sérgio Pinheiro fica selecionado, destacado e centrado, e o painel de detalhes mostra-o. A pesquisa mantém-se.
2. **Filtro de categoria (US1)**: filtrar por "Banca"; pesquisar "sérgio" e escolher o resultado. A Vodafone abre e
   o filtro volta a "Todas".
3. **Edição por guardar**: abrir "Editar" numa pessoa, pesquisar e escolher um resultado de outra empresa; cancelar
   a confirmação. Nada muda: a empresa e a pessoa em edição mantêm-se.
4. **Nome da empresa (US2)**: pesquisar "voda". "Vodafone" aparece na secção "Empresas", antes das pessoas.
   Escolhê-la abre a Vodafone sem seleção e com a pesquisa vazia.
5. **Cargo em todas (US2)**: pesquisar "cfo". A árvore da empresa aberta mostra o seu CFO e "Noutras empresas"
   mostra o outro, com a empresa.
6. **Âmbito (US3)**: escolher "Empresa atual" e pesquisar "cfo": só a árvore da empresa aberta. Voltar a "Todas":
   as secções de fora reaparecem. Recarregar a página: o âmbito escolhido mantém-se.
7. **Sem resultados**: pesquisar um texto que não existe: "Sem resultados". Pesquisar algo que só existe noutra
   empresa: "Sem resultados nesta empresa" e o resultado por baixo.
8. **Mais de 50**: com uma empresa grande, pesquisar uma letra comum: 50 resultados e a nota "Há mais resultados;
   refine a pesquisa.".
