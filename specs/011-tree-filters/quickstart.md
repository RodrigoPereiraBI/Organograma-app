# Quickstart: Filtros na árvore e entre organizações

## Preparação

- `npx ng serve`, abrir `http://localhost:4200`.
- Carregar pelo menos três organizações: duas com `"category": "Banca"` no topo e uma com `"Telecom"`, cada uma com
  pessoas cujo cargo contém "Diretor" e outras sem.
- Testes: `Set-Location 'C:\repos\Organograma-app'; npx ng test --watch=false` (C maiúsculo).

## Cenários

1. **Cargo na empresa aberta (US1)**: Cargo = "diretor". No diagrama, os diretores e as suas chefias até ao topo
   ficam normais e o resto esbatido. A árvore mostra só esses, sem as equipas dos diretores.
2. **Clicar num nó esbatido**: seleciona-o e abre o painel, como hoje.
3. **Empresa aberta excluída**: Categoria = "Telecom" com uma empresa "Banca" aberta. O diagrama fica todo
   esbatido, a árvore diz "Nenhuma pessoa corresponde aos filtros", e a empresa continua no menu.
4. **Lista entre empresas (US2)**: Categoria = "Banca", Cargo = "diretor", interruptor em "Lista". A tabela tem
   todos os diretores das duas empresas "Banca" e nenhuma da "Telecom"; o topo mostra "N pessoas em 2
   organizações". Conferir N à mão.
5. **Abrir uma linha**: clicar numa linha de outra empresa. Volta ao diagrama, com essa empresa aberta e a pessoa
   selecionada e centrada.
6. **Lista sem filtros**: limpar tudo; a lista tem todas as pessoas de todas as empresas.
7. **Filtros + pesquisa**: Cargo = "diretor" e pesquisa por um nome. Só conta quem corresponde a ambos, na árvore,
   no diagrama, em "Noutras empresas" e na lista.
8. **Limpar filtros (US3)**: com os três critérios ativos e uma pesquisa, "Limpar filtros" esvazia os critérios e
   mantém a pesquisa. Sem critérios, o botão está desativado.
9. **Trocar de empresa**: os filtros mantêm-se. **Carregar um ficheiro**: os filtros limpam-se.
10. **Sem categorias**: com organizações sem categoria nenhuma, o critério Categoria não aparece.
